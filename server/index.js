import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  db,
  ROOT_DIR,
  areFriends,
  getBookPermission,
  serializeBook,
  extractBookUploadFilenames,
  registerUploadedAsset,
  markAssetsAttached,
  reconcileBookUpdateAssets,
  cleanupBookDeletedAssets,
  sweepExpiredOrphans,
  cleanupOwnedDraftAssets
} from './db.js';
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
  hashPassword,
  verifyPassword,
  generateShortId,
  generateSessionToken,
  parseCookies,
  buildSessionCookie,
  buildClearSessionCookie
} from './auth.js';
import { saveBase64Image, saveBinaryImage, deleteUploadedFile, serveUploadedFile, MAX_IMAGE_BYTES } from './upload.js';

const PORT = Number(process.env.PORT || 3188);
const HOST = process.env.HOST || '0.0.0.0';
const DIST_DIR = path.join(ROOT_DIR, 'dist');
let lastReadSweepAt = 0;

function maybeSweepOrphansOnRead() {
  const now = Date.now();
  if (now - lastReadSweepAt < 3 * 60 * 1000) return;
  lastReadSweepAt = now;
  try {
    sweepExpiredOrphans(db, deleteUploadedFile, { limit: 25 });
  } catch {
    // non-fatal background GC
  }
}

const STATIC_MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders
  });
  res.end(body);
}

function readRawBody(req, maxBytes = 25 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('请求体超出体积限制'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

async function readJsonBody(req) {
  const buf = await readRawBody(req);
  if (!buf.length) return {};
  try {
    return JSON.parse(buf.toString('utf8'));
  } catch {
    throw new Error('JSON 格式错误');
  }
}

function getAuthenticatedUser(req) {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) return null;
  const row = db.prepare(`
    SELECT u.id, u.short_id, u.username, u.nickname, u.avatar_bg, s.expires_at
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token = ?
  `).get(token);
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
    return null;
  }
  return {
    id: row.id,
    shortId: row.short_id,
    username: row.username,
    nickname: row.nickname,
    avatarBg: row.avatar_bg,
    token
  };
}

function createSession(userId) {
  const token = generateSessionToken();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS).toISOString();
  db.prepare('INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
    .run(token, userId, expiresAt, now.toISOString());
  return token;
}

function publicUser(u) {
  return {
    shortId: u.shortId || u.short_id,
    username: u.username,
    nickname: u.nickname,
    avatarBg: u.avatarBg || u.avatar_bg
  };
}

function serveStatic(req, res, pathname) {
  if (!fs.existsSync(DIST_DIR)) return false;
  let rel = pathname === '/' ? '/index.html' : pathname;
  try {
    rel = decodeURIComponent(rel);
  } catch {
    return false;
  }
  const safePath = path.normalize(path.join(DIST_DIR, rel));
  if (!safePath.startsWith(DIST_DIR)) return false;

  let target = safePath;
  if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) {
    target = path.join(DIST_DIR, 'index.html');
    if (!fs.existsSync(target)) return false;
  }
  const ext = path.extname(target).toLowerCase();
  const mime = STATIC_MIME[ext] || 'application/octet-stream';
  const cacheControl = ext === '.html' ? 'no-cache' : 'public, max-age=86400';
  res.writeHead(200, { 'Content-Type': mime, 'Cache-Control': cacheControl });
  fs.createReadStream(target).pipe(res);
  return true;
}

async function handleApi(req, res, urlObj) {
  const { pathname } = urlObj;
  const method = req.method || 'GET';

  // Health check
  if (method === 'GET' && pathname === '/api/health') {
    return sendJson(res, 200, { ok: true, time: new Date().toISOString() });
  }

  // ---- AUTH ----
  if (method === 'GET' && pathname === '/api/auth/me') {
    const user = getAuthenticatedUser(req);
    return sendJson(res, 200, { user: user ? publicUser(user) : null, demoEnabled: true });
  }

  if (method === 'POST' && pathname === '/api/auth/register') {
    const body = await readJsonBody(req);
    const username = String(body.username || '').trim().toLowerCase();
    const password = String(body.password || '');
    const nickname = String(body.nickname || '').trim() || username;
    const avatarBg = String(body.avatarBg || '#B4E1D8').trim();

    if (!/^[a-z0-9_]{3,24}$/.test(username)) {
      return sendJson(res, 400, { error: '用户名需为 3~24 位字母、数字或下划线' });
    }
    if (password.length < 6) {
      return sendJson(res, 400, { error: '密码长度至少为 6 位' });
    }
    const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
    if (existing) {
      return sendJson(res, 409, { error: '该用户名已被注册' });
    }

    const shortId = generateShortId(db);
    const now = new Date().toISOString();
    const resInsert = db.prepare(`
      INSERT INTO users (short_id, username, password_hash, nickname, avatar_bg, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(shortId, username, hashPassword(password), nickname.slice(0, 20), avatarBg, now);

    const userId = Number(resInsert.lastInsertRowid);

    // Give the new user a clean starter book so they can open and start creating immediately
    const starterBookId = `b_${crypto.randomBytes(6).toString('hex')}`;
    const starterSpreads = [{ left: { empty: true, photos: [], stickers: [] }, right: { empty: true, photos: [], stickers: [] } }];
    db.prepare(`
      INSERT INTO books (id, user_id, title, sub, cover_bg, cover_depth, cover_layout, cover_img, spreads_json, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(starterBookId, userId, 'ISSUE NO.01', 'PRIVATE ARCHIVE / 2026', '#E6E0D4', 0, 'corner', 'sample:sea', JSON.stringify(starterSpreads), now, now);

    const token = createSession(userId);
    return sendJson(
      res,
      201,
      { user: { shortId, username, nickname: nickname.slice(0, 20), avatarBg } },
      { 'Set-Cookie': buildSessionCookie(token) }
    );
  }

  if (method === 'POST' && pathname === '/api/auth/login') {
    const body = await readJsonBody(req);
    const username = String(body.username || '').trim().toLowerCase();
    const password = String(body.password || '');
    const row = db.prepare('SELECT * FROM users WHERE username = ? OR UPPER(short_id) = UPPER(?)').get(username, username);
    if (!row || !verifyPassword(password, row.password_hash)) {
      return sendJson(res, 401, { error: '用户名/ID 或密码错误' });
    }
    const token = createSession(row.id);
    return sendJson(
      res,
      200,
      { user: publicUser(row) },
      { 'Set-Cookie': buildSessionCookie(token) }
    );
  }

  if (method === 'POST' && pathname === '/api/auth/logout') {
    const user = getAuthenticatedUser(req);
    if (user?.token) {
      db.prepare('DELETE FROM sessions WHERE token = ?').run(user.token);
    }
    return sendJson(res, 200, { ok: true }, { 'Set-Cookie': buildClearSessionCookie() });
  }

  // All routes below require authentication
  const user = getAuthenticatedUser(req);
  if (!user) {
    return sendJson(res, 401, { error: '请先登录' });
  }

  if (method === 'PATCH' && pathname === '/api/auth/profile') {
    const body = await readJsonBody(req);
    const nickname = String(body.nickname || user.nickname).trim().slice(0, 20);
    const avatarBg = String(body.avatarBg || user.avatarBg).trim();
    db.prepare('UPDATE users SET nickname = ?, avatar_bg = ? WHERE id = ?').run(nickname, avatarBg, user.id);
    return sendJson(res, 200, { user: { ...publicUser(user), nickname, avatarBg } });
  }

  // ---- UPLOADS ----
  if (method === 'POST' && pathname === '/api/uploads') {
    const ct = String(req.headers['content-type'] || '').toLowerCase();
    let saved;
    if (ct.startsWith('image/')) {
      const buf = await readRawBody(req, MAX_IMAGE_BYTES + 1024);
      saved = saveBinaryImage(buf, ct);
    } else {
      const body = await readJsonBody(req);
      saved = saveBase64Image(body.dataUrl);
    }
    registerUploadedAsset(db, saved.filename, user.id, new Date().toISOString());
    try {
      sweepExpiredOrphans(db, deleteUploadedFile);
    } catch {
      // non-fatal background GC
    }
    return sendJson(res, 201, saved);
  }

  if (method === 'POST' && pathname === '/api/uploads/cleanup') {
    const body = await readJsonBody(req);
    const urls = Array.isArray(body.urls) ? body.urls : [];
    const deleted = cleanupOwnedDraftAssets(db, user.id, urls, deleteUploadedFile);
    return sendJson(res, 200, { ok: true, deleted });
  }

  // ---- BOOKS ----
  if (method === 'GET' && pathname === '/api/books') {
    maybeSweepOrphansOnRead();
    const rows = db.prepare('SELECT * FROM books WHERE user_id = ? ORDER BY updated_at DESC').all(user.id);
    return sendJson(res, 200, { books: rows.map(serializeBook) });
  }

  if (method === 'POST' && pathname === '/api/books') {
    const body = await readJsonBody(req);
    const now = new Date().toISOString();
    const id = `b_${crypto.randomBytes(6).toString('hex')}`;
    const title = String(body.title || 'NEW EDITION').trim().slice(0, 60) || 'NEW EDITION';
    const sub = String(body.sub || 'ISSUE / 2026').trim().slice(0, 60);
    const coverBg = String(body.coverBg || '#B4E1D8');
    const rawDepth = Number(body.coverDepth);
    const coverDepth = Number.isFinite(rawDepth) ? Math.round(rawDepth) : 0;
    const coverLayout = ['corner', 'center', 'full'].includes(body.coverLayout) ? body.coverLayout : 'corner';
    const coverImg = String(body.coverImg || 'sample:sea');
    const spreads = Array.isArray(body.spreads) && body.spreads.length
      ? body.spreads
      : [{ left: { empty: true, photos: [] }, right: { empty: true, photos: [] } }];

    db.prepare(`
      INSERT INTO books (id, user_id, title, sub, cover_bg, cover_depth, cover_layout, cover_img, spreads_json, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, user.id, title, sub, coverBg, coverDepth, coverLayout, coverImg, JSON.stringify(spreads), now, now);

    markAssetsAttached(db, extractBookUploadFilenames(coverImg, spreads));
    try {
      sweepExpiredOrphans(db, deleteUploadedFile);
    } catch {
      // non-fatal GC
    }

    const created = db.prepare('SELECT * FROM books WHERE id = ?').get(id);
    return sendJson(res, 201, { book: serializeBook(created) });
  }

  const bookMatch = pathname.match(/^\/api\/books\/([a-zA-Z0-9_-]+)$/);
  if (bookMatch) {
    const bookId = bookMatch[1];
    const row = db.prepare('SELECT * FROM books WHERE id = ?').get(bookId);
    if (!row) return sendJson(res, 404, { error: '纪念册不存在' });

    if (method === 'GET') {
      const permission = getBookPermission(user.id, row.user_id);
      if (permission === 'none') {
        return sendJson(res, 403, { error: '无权查看此私密纪念册' });
      }
      return sendJson(res, 200, {
        book: serializeBook(row),
        permission,
        readOnly: permission !== 'owner' && permission !== 'edit'
      });
    }

    if (method === 'PUT') {
      const permission = getBookPermission(user.id, row.user_id);
      if (permission !== 'owner' && permission !== 'edit') {
        return sendJson(res, 403, {
          error: permission === 'read' ? '好友当前仅开放只读权限或已收回共同编辑权限' : '无权修改此纪念册',
          code: 'PERMISSION_REVOKED'
        });
      }
      const body = await readJsonBody(req);
      const now = new Date().toISOString();
      const title = body.title !== undefined ? String(body.title).slice(0, 60) : row.title;
      const sub = body.sub !== undefined ? String(body.sub).slice(0, 60) : row.sub;
      const coverBg = body.coverBg !== undefined ? String(body.coverBg) : row.cover_bg;
      const parsedDepth = body.coverDepth !== undefined ? Number(body.coverDepth) : row.cover_depth;
      const coverDepth = Number.isFinite(parsedDepth) ? Math.round(parsedDepth) : row.cover_depth;
      const coverLayout = ['corner', 'center', 'full'].includes(body.coverLayout) ? body.coverLayout : row.cover_layout;
      const coverImg = body.coverImg !== undefined ? String(body.coverImg) : row.cover_img;
      const spreadsJson = Array.isArray(body.spreads) ? JSON.stringify(body.spreads) : row.spreads_json;

      const prevFiles = extractBookUploadFilenames(row.cover_img, row.spreads_json);

      db.prepare(`
        UPDATE books
        SET title = ?, sub = ?, cover_bg = ?, cover_depth = ?, cover_layout = ?, cover_img = ?, spreads_json = ?, updated_at = ?
        WHERE id = ?
      `).run(title, sub, coverBg, coverDepth, coverLayout, coverImg, spreadsJson, now, bookId);

      const nextFiles = extractBookUploadFilenames(coverImg, spreadsJson);
      reconcileBookUpdateAssets(db, row.user_id, prevFiles, nextFiles, now);
      try {
        sweepExpiredOrphans(db, deleteUploadedFile);
      } catch {
        // non-fatal GC
      }

      const updated = db.prepare('SELECT * FROM books WHERE id = ?').get(bookId);
      return sendJson(res, 200, { book: serializeBook(updated), permission });
    }

    if (method === 'DELETE') {
      if (row.user_id !== user.id) {
        return sendJson(res, 403, { error: '仅作者本人可删除纪念册' });
      }
      const bookFiles = extractBookUploadFilenames(row.cover_img, row.spreads_json);
      db.prepare('DELETE FROM books WHERE id = ? AND user_id = ?').run(bookId, user.id);
      const deletedFiles = cleanupBookDeletedAssets(db, bookFiles, deleteUploadedFile);
      try {
        sweepExpiredOrphans(db, deleteUploadedFile);
      } catch {
        // non-fatal GC
      }
      return sendJson(res, 200, { ok: true, deletedFiles });
    }
  }

  // ---- FRIENDS & PRIVACY ----
  if (method === 'GET' && pathname === '/api/friends') {
    const friendRows = db.prepare(`
      SELECT u.id, u.short_id, u.nickname, u.avatar_bg, fr.updated_at AS since,
             fr.from_user_id, fr.from_perm, fr.to_perm
      FROM friend_requests fr
      JOIN users u ON u.id = CASE WHEN fr.from_user_id = ? THEN fr.to_user_id ELSE fr.from_user_id END
      WHERE fr.status = 'accepted' AND (fr.from_user_id = ? OR fr.to_user_id = ?)
      ORDER BY fr.updated_at DESC
    `).all(user.id, user.id, user.id);

    const friends = friendRows.map((f) => {
      const bookCount = db.prepare('SELECT COUNT(*) AS c FROM books WHERE user_id = ?').get(f.id).c;
      const iAmFrom = f.from_user_id === user.id;
      const myGrant = (iAmFrom ? f.from_perm : f.to_perm) === 'edit' ? 'edit' : 'read';
      const theirGrant = (iAmFrom ? f.to_perm : f.from_perm) === 'edit' ? 'edit' : 'read';
      return {
        shortId: f.short_id,
        nickname: f.nickname,
        avatarBg: f.avatar_bg,
        bookCount,
        since: f.since,
        myGrant,
        theirGrant
      };
    });

    const incomingRows = db.prepare(`
      SELECT fr.id, fr.note, fr.created_at, u.short_id, u.nickname, u.avatar_bg
      FROM friend_requests fr
      JOIN users u ON u.id = fr.from_user_id
      WHERE fr.to_user_id = ? AND fr.status = 'pending'
      ORDER BY fr.created_at DESC
    `).all(user.id);

    const outgoingRows = db.prepare(`
      SELECT fr.id, fr.note, fr.status, fr.created_at, u.short_id, u.nickname, u.avatar_bg
      FROM friend_requests fr
      JOIN users u ON u.id = fr.to_user_id
      WHERE fr.from_user_id = ? AND fr.status = 'pending'
      ORDER BY fr.created_at DESC
    `).all(user.id);

    return sendJson(res, 200, {
      friends,
      incomingRequests: incomingRows.map((r) => ({
        id: r.id,
        shortId: r.short_id,
        nickname: r.nickname,
        avatarBg: r.avatar_bg,
        note: r.note,
        createdAt: r.created_at
      })),
      outgoingRequests: outgoingRows.map((r) => ({
        id: r.id,
        shortId: r.short_id,
        nickname: r.nickname,
        avatarBg: r.avatar_bg,
        note: r.note,
        status: r.status,
        createdAt: r.created_at
      }))
    });
  }

  if (method === 'POST' && pathname === '/api/friends/invite') {
    const body = await readJsonBody(req);
    const targetShortId = String(body.targetShortId || '').trim().toUpperCase();
    const note = String(body.note || '').trim().slice(0, 80);

    if (!targetShortId) return sendJson(res, 400, { error: '请输入好友唯一 ID（如 ZN-30916）' });

    const target = db.prepare('SELECT id, short_id, nickname, avatar_bg FROM users WHERE UPPER(short_id) = ?').get(targetShortId);
    if (!target) return sendJson(res, 404, { error: `未找到用户 ID：${targetShortId}` });
    if (target.id === user.id) return sendJson(res, 400, { error: '不能添加自己为好友' });

    if (areFriends(user.id, target.id)) {
      return sendJson(res, 409, { error: `你与 ${target.nickname} (${target.short_id}) 已经是好友了` });
    }

    const now = new Date().toISOString();
    // If target already sent us a pending request, accept immediately with default read-only permissions!
    const reverse = db.prepare('SELECT * FROM friend_requests WHERE from_user_id = ? AND to_user_id = ?').get(target.id, user.id);
    if (reverse && reverse.status === 'pending') {
      db.prepare("UPDATE friend_requests SET status = 'accepted', from_perm = 'read', to_perm = 'read', updated_at = ? WHERE id = ?").run(now, reverse.id);
      return sendJson(res, 200, { autoAccepted: true, message: `对方已向你发出邀请，已自动成为好友（${target.nickname}）` });
    }

    const existing = db.prepare('SELECT * FROM friend_requests WHERE from_user_id = ? AND to_user_id = ?').get(user.id, target.id);
    if (existing) {
      if (existing.status === 'pending') {
        return sendJson(res, 409, { error: '已向对方发送过邀请，等待对方同意中' });
      }
      db.prepare("UPDATE friend_requests SET status = 'pending', from_perm = 'read', to_perm = 'read', note = ?, updated_at = ? WHERE id = ?")
        .run(note || '想互看彼此的纪念册书架~', now, existing.id);
    } else {
      db.prepare(`
        INSERT INTO friend_requests (from_user_id, to_user_id, note, status, from_perm, to_perm, created_at, updated_at)
        VALUES (?, ?, ?, 'pending', 'read', 'read', ?, ?)
      `).run(user.id, target.id, note || '想互看彼此的纪念册书架~', now, now);
    }

    return sendJson(res, 201, {
      ok: true,
      message: `已向 ${target.nickname} (${target.short_id}) 发送查看书架邀请`
    });
  }

  const respondMatch = pathname.match(/^\/api\/friends\/requests\/(\d+)\/respond$/);
  if (method === 'POST' && respondMatch) {
    const reqId = Number(respondMatch[1]);
    const body = await readJsonBody(req);
    const action = body.action;
    if (action !== 'accept' && action !== 'reject') {
      return sendJson(res, 400, { error: '无效操作' });
    }
    const row = db.prepare('SELECT * FROM friend_requests WHERE id = ? AND to_user_id = ?').get(reqId, user.id);
    if (!row) return sendJson(res, 404, { error: '邀请记录不存在' });
    if (row.status !== 'pending') return sendJson(res, 409, { error: '该邀请已处理，无法重复操作' });
    const now = new Date().toISOString();
    const newStatus = action === 'accept' ? 'accepted' : 'rejected';
    db.prepare("UPDATE friend_requests SET status = ?, from_perm = 'read', to_perm = 'read', updated_at = ? WHERE id = ?")
      .run(newStatus, now, reqId);
    return sendJson(res, 200, { ok: true, status: newStatus });
  }

  const permMatch = pathname.match(/^\/api\/friends\/([A-Za-z0-9-]+)\/permission$/);
  if (method === 'PATCH' && permMatch) {
    const shortId = permMatch[1].toUpperCase();
    const body = await readJsonBody(req);
    const permission = body.permission;
    if (permission !== 'read' && permission !== 'edit') {
      return sendJson(res, 400, { error: '权限值无效，仅支持 read 或 edit' });
    }
    const friend = db.prepare('SELECT id, short_id, nickname FROM users WHERE UPPER(short_id) = ?').get(shortId);
    if (!friend) return sendJson(res, 404, { error: '好友不存在' });
    const row = db.prepare(`
      SELECT id, from_user_id, to_user_id
      FROM friend_requests
      WHERE status = 'accepted'
        AND ((from_user_id = ? AND to_user_id = ?) OR (from_user_id = ? AND to_user_id = ?))
      LIMIT 1
    `).get(user.id, friend.id, friend.id, user.id);
    if (!row) return sendJson(res, 403, { error: '你们尚未互为好友，无法设置权限' });

    const now = new Date().toISOString();
    if (row.from_user_id === user.id) {
      db.prepare('UPDATE friend_requests SET from_perm = ?, updated_at = ? WHERE id = ?').run(permission, now, row.id);
    } else {
      db.prepare('UPDATE friend_requests SET to_perm = ?, updated_at = ? WHERE id = ?').run(permission, now, row.id);
    }
    return sendJson(res, 200, { ok: true, shortId: friend.short_id, myGrant: permission });
  }

  const friendBooksMatch = pathname.match(/^\/api\/friends\/([A-Za-z0-9-]+)\/books$/);
  if (method === 'GET' && friendBooksMatch) {
    const shortId = friendBooksMatch[1].toUpperCase();
    const friend = db.prepare('SELECT id, short_id, nickname, avatar_bg FROM users WHERE UPPER(short_id) = ?').get(shortId);
    if (!friend) return sendJson(res, 404, { error: '好友不存在' });
    const permission = getBookPermission(user.id, friend.id);
    if (permission === 'none') {
      return sendJson(res, 403, { error: '对方尚未同意你的查看邀请，无法访问其书架' });
    }
    const rows = db.prepare('SELECT * FROM books WHERE user_id = ? ORDER BY updated_at DESC').all(friend.id);
    return sendJson(res, 200, {
      friend: { shortId: friend.short_id, nickname: friend.nickname, avatarBg: friend.avatar_bg },
      books: rows.map(serializeBook),
      permission,
      readOnly: permission !== 'owner' && permission !== 'edit'
    });
  }

  const removeFriendMatch = pathname.match(/^\/api\/friends\/([A-Za-z0-9-]+)$/);
  if (method === 'DELETE' && removeFriendMatch) {
    const shortId = removeFriendMatch[1].toUpperCase();
    const friend = db.prepare('SELECT id FROM users WHERE UPPER(short_id) = ?').get(shortId);
    if (!friend) return sendJson(res, 404, { error: '好友不存在' });
    db.prepare(`
      DELETE FROM friend_requests
      WHERE (from_user_id = ? AND to_user_id = ?) OR (from_user_id = ? AND to_user_id = ?)
    `).run(user.id, friend.id, friend.id, user.id);
    return sendJson(res, 200, { ok: true });
  }

  return sendJson(res, 404, { error: '接口不存在' });
}

export async function handleRequest(req, res) {
  try {
    const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const { pathname } = urlObj;

    if (pathname.startsWith('/uploads/')) {
      return serveUploadedFile(req, res, pathname);
    }

    if (pathname.startsWith('/api/')) {
      return await handleApi(req, res, urlObj);
    }

    if (serveStatic(req, res, pathname)) {
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Frontend not built yet. Run npm run build or use Vite dev server.');
  } catch (err) {
    console.error('[Server Error]', err);
    if (!res.headersSent) {
      sendJson(res, 500, { error: err.message || '服务器内部错误' });
    }
  }
}

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMainModule) {
  const server = http.createServer(handleRequest);
  server.listen(PORT, HOST, () => {
    console.log(`memoryAlbumm server listening on http://127.0.0.1:${PORT}`);
  });
}
