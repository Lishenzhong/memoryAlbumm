const SESSION_COOKIE_NAME = 'zine_session';
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB

const MIME_TO_EXT = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif'
};

const EXT_TO_MIME = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif'
};

function toHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex) {
  const clean = String(hex || '').trim();
  if (clean.length % 2 !== 0) return null;
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    const val = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
    if (Number.isNaN(val)) return null;
    out[i] = val;
  }
  return out;
}

function randomHex(byteLength) {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return toHex(bytes);
}

function timingSafeEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function hashPassword(password) {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey('raw', enc.encode(String(password)), 'PBKDF2', false, ['deriveBits']);
  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    baseKey,
    256
  );
  return `pbkdf2$${toHex(salt)}$${toHex(new Uint8Array(derived))}`;
}

async function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.startsWith('pbkdf2$')) return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3) return false;
  const salt = fromHex(parts[1]);
  const expected = fromHex(parts[2]);
  if (!salt || !expected) return false;
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey('raw', enc.encode(String(password)), 'PBKDF2', false, ['deriveBits']);
  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    baseKey,
    expected.length * 8
  );
  return timingSafeEqual(new Uint8Array(derived), expected);
}

function parseCookies(cookieHeader) {
  const result = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        result[key] = decodeURIComponent(val);
      } catch {
        result[key] = val;
      }
    }
  }
  return result;
}

function buildSessionCookie(token, isHttps, maxAgeSeconds = Math.floor(SESSION_TTL_MS / 1000)) {
  const secure = isHttps ? '; Secure' : '';
  return `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAgeSeconds}${secure}`;
}

function buildClearSessionCookie(isHttps) {
  const secure = isHttps ? '; Secure' : '';
  return `${SESSION_COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`;
}

function jsonResponse(status, data, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders
    }
  });
}

async function readJsonBody(request) {
  const text = await request.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    throw new Error('JSON 格式错误');
  }
}

function publicUser(u) {
  return {
    shortId: u.shortId || u.short_id,
    username: u.username,
    nickname: u.nickname,
    avatarBg: u.avatarBg || u.avatar_bg
  };
}

function serializeBook(row) {
  let spreads = [];
  try {
    spreads = JSON.parse(row.spreads_json || '[]');
  } catch {
    spreads = [{ left: { empty: true, photos: [], stickers: [] }, right: { empty: true, photos: [], stickers: [] } }];
  }
  return {
    id: row.id,
    title: row.title,
    sub: row.sub,
    coverBg: row.cover_bg,
    coverDepth: row.cover_depth,
    coverLayout: row.cover_layout,
    coverImg: row.cover_img,
    spreads,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

async function generateShortId(db) {
  const buf = new Uint32Array(1);
  for (let i = 0; i < 40; i++) {
    crypto.getRandomValues(buf);
    const num = 10000 + (buf[0] % 90000);
    const candidate = `ZN-${num}`;
    const exists = await db.prepare('SELECT 1 FROM users WHERE short_id = ?').bind(candidate).first();
    if (!exists) return candidate;
  }
  return `ZN-${Date.now().toString().slice(-6)}`;
}

async function getAuthenticatedUser(request, db) {
  const cookies = parseCookies(request.headers.get('Cookie'));
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) return null;
  const row = await db
    .prepare(
      `SELECT u.id, u.short_id, u.username, u.nickname, u.avatar_bg, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`
    )
    .bind(token)
    .first();
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    await db.prepare('DELETE FROM sessions WHERE token = ?').bind(token).run();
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

async function createSession(db, userId) {
  const token = randomHex(32);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS).toISOString();
  await db
    .prepare('INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
    .bind(token, userId, expiresAt, now.toISOString())
    .run();
  return token;
}

async function areFriends(db, userIdA, userIdB) {
  if (!userIdA || !userIdB) return false;
  if (userIdA === userIdB) return true;
  const row = await db
    .prepare(
      `SELECT 1 FROM friend_requests
       WHERE status = 'accepted'
         AND ((from_user_id = ? AND to_user_id = ?) OR (from_user_id = ? AND to_user_id = ?))
       LIMIT 1`
    )
    .bind(userIdA, userIdB, userIdB, userIdA)
    .first();
  return Boolean(row);
}

function decodeBase64ToBytes(base64Str) {
  const binaryStr = atob(base64Str);
  const len = binaryStr.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryStr.charCodeAt(i);
  }
  return bytes;
}

async function handleUploadImage(request, env) {
  if (!env.BUCKET) {
    return jsonResponse(500, { error: 'R2 存储桶未配置' });
  }
  const ctHeader = String(request.headers.get('Content-Type') || '').toLowerCase();
  let mime = '';
  let bytes = null;

  if (ctHeader.startsWith('image/')) {
    mime = ctHeader.split(';')[0].trim();
    const arrBuf = await request.arrayBuffer();
    bytes = new Uint8Array(arrBuf);
  } else {
    const body = await readJsonBody(request);
    const dataUrl = String(body.dataUrl || '');
    const m = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!m) {
      return jsonResponse(400, { error: '无效的图片格式，请上传 JPG/PNG/WebP/GIF 图片' });
    }
    mime = m[1].toLowerCase();
    bytes = decodeBase64ToBytes(m[2]);
  }

  const ext = MIME_TO_EXT[mime];
  if (!ext) {
    return jsonResponse(400, { error: '仅支持 JPG / PNG / WebP / GIF 格式图片' });
  }
  if (!bytes || bytes.byteLength === 0) {
    return jsonResponse(400, { error: '上传的图片内容为空' });
  }
  if (bytes.byteLength > MAX_IMAGE_BYTES) {
    return jsonResponse(400, { error: '单张图片不能超过 15MB' });
  }

  const filename = `${Date.now()}-${randomHex(6)}.${ext}`;
  await env.BUCKET.put(filename, bytes, {
    httpMetadata: {
      contentType: mime,
      cacheControl: 'public, max-age=31536000, immutable'
    }
  });

  return jsonResponse(201, {
    url: `/uploads/${filename}`,
    filename,
    size: bytes.byteLength,
    mime
  });
}

async function handleServeUpload(request, env, pathname) {
  if (!env.BUCKET) {
    return new Response('Storage not configured', { status: 500 });
  }
  const key = pathname.replace(/^\/uploads\//, '');
  if (!/^[a-zA-Z0-9._-]+$/.test(key)) {
    return new Response('Invalid filename', { status: 400 });
  }

  // Check Cloudflare Edge Cache first for blazing-fast repeat loads
  const cache = caches.default;
  const cacheKey = new Request(request.url, { method: 'GET' });
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  const object = await env.BUCKET.get(key);
  if (!object) {
    return new Response('Not Found', { status: 404 });
  }

  const ext = key.split('.').pop()?.toLowerCase() || '';
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  if (!headers.get('Content-Type')) {
    headers.set('Content-Type', EXT_TO_MIME[ext] || 'application/octet-stream');
  }
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  headers.set('ETag', object.httpEtag);

  if (request.headers.get('If-None-Match') === object.httpEtag) {
    return new Response(null, { status: 304, headers });
  }

  const response = new Response(object.body, { status: 200, headers });
  return response;
}

async function handleApi(request, env, url, ctx) {
  const { pathname } = url;
  const method = request.method.toUpperCase();
  const isHttps = url.protocol === 'https:';
  const db = env.DB;

  if (method === 'GET' && pathname === '/api/health') {
    return jsonResponse(200, {
      ok: true,
      runtime: 'cloudflare-workers',
      demoEnabled: false,
      time: new Date().toISOString()
    });
  }

  // ---- AUTH ----
  if (method === 'GET' && pathname === '/api/auth/me') {
    const user = await getAuthenticatedUser(request, db);
    return jsonResponse(200, {
      user: user ? publicUser(user) : null,
      demoEnabled: false
    });
  }

  if (method === 'POST' && pathname === '/api/auth/register') {
    const body = await readJsonBody(request);
    const username = String(body.username || '').trim().toLowerCase();
    const password = String(body.password || '');
    const nickname = String(body.nickname || '').trim() || username;
    const avatarBg = String(body.avatarBg || '#B4E1D8').trim();

    if (!/^[a-z0-9_]{3,24}$/.test(username)) {
      return jsonResponse(400, { error: '用户名需为 3~24 位字母、数字或下划线' });
    }
    if (password.length < 6) {
      return jsonResponse(400, { error: '密码长度至少为 6 位' });
    }
    const existing = await db.prepare('SELECT id FROM users WHERE username = ?').bind(username).first();
    if (existing) {
      return jsonResponse(409, { error: '该用户名已被注册' });
    }

    const shortId = await generateShortId(db);
    const now = new Date().toISOString();
    const pwdHash = await hashPassword(password);
    const safeNickname = nickname.slice(0, 20);

    const resInsert = await db
      .prepare(
        `INSERT INTO users (short_id, username, password_hash, nickname, avatar_bg, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .bind(shortId, username, pwdHash, safeNickname, avatarBg, now)
      .run();

    const userId = Number(resInsert.meta?.last_row_id);

    // Give the new user a clean starter book so they can open and create immediately
    const starterBookId = `b_${randomHex(6)}`;
    const starterSpreads = [
      { left: { empty: true, photos: [], stickers: [] }, right: { empty: true, photos: [], stickers: [] } }
    ];
    await db
      .prepare(
        `INSERT INTO books (id, user_id, title, sub, cover_bg, cover_depth, cover_layout, cover_img, spreads_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        starterBookId,
        userId,
        'ISSUE NO.01',
        'PRIVATE ARCHIVE / 2026',
        '#E6E0D4',
        0,
        'corner',
        'sample:sea',
        JSON.stringify(starterSpreads),
        now,
        now
      )
      .run();

    const token = await createSession(db, userId);
    return jsonResponse(
      201,
      { user: { shortId, username, nickname: safeNickname, avatarBg } },
      { 'Set-Cookie': buildSessionCookie(token, isHttps) }
    );
  }

  if (method === 'POST' && pathname === '/api/auth/login') {
    const body = await readJsonBody(request);
    const username = String(body.username || '').trim().toLowerCase();
    const password = String(body.password || '');
    const row = await db
      .prepare('SELECT * FROM users WHERE username = ? OR UPPER(short_id) = UPPER(?)')
      .bind(username, username)
      .first();
    if (!row || !(await verifyPassword(password, row.password_hash))) {
      return jsonResponse(401, { error: '用户名/ID 或密码错误' });
    }
    const token = await createSession(db, row.id);
    return jsonResponse(
      200,
      { user: publicUser(row) },
      { 'Set-Cookie': buildSessionCookie(token, isHttps) }
    );
  }

  if (method === 'POST' && pathname === '/api/auth/logout') {
    const user = await getAuthenticatedUser(request, db);
    if (user?.token) {
      await db.prepare('DELETE FROM sessions WHERE token = ?').bind(user.token).run();
    }
    return jsonResponse(200, { ok: true }, { 'Set-Cookie': buildClearSessionCookie(isHttps) });
  }

  // All routes below require authentication
  const user = await getAuthenticatedUser(request, db);
  if (!user) {
    return jsonResponse(401, { error: '请先登录' });
  }

  if (method === 'PATCH' && pathname === '/api/auth/profile') {
    const body = await readJsonBody(request);
    const nickname = String(body.nickname || user.nickname).trim().slice(0, 20);
    const avatarBg = String(body.avatarBg || user.avatarBg).trim();
    await db
      .prepare('UPDATE users SET nickname = ?, avatar_bg = ? WHERE id = ?')
      .bind(nickname, avatarBg, user.id)
      .run();
    return jsonResponse(200, { user: { ...publicUser(user), nickname, avatarBg } });
  }

  // ---- UPLOADS ----
  if (method === 'POST' && pathname === '/api/uploads') {
    return handleUploadImage(request, env);
  }

  // ---- BOOKS ----
  if (method === 'GET' && pathname === '/api/books') {
    const { results = [] } = await db
      .prepare('SELECT * FROM books WHERE user_id = ? ORDER BY updated_at DESC')
      .bind(user.id)
      .all();
    return jsonResponse(200, { books: results.map(serializeBook) });
  }

  if (method === 'POST' && pathname === '/api/books') {
    const body = await readJsonBody(request);
    const now = new Date().toISOString();
    const id = `b_${randomHex(6)}`;
    const title = String(body.title || 'ISSUE NO.01').trim().slice(0, 60) || 'ISSUE NO.01';
    const sub = String(body.sub || 'PRIVATE ARCHIVE / 2026').trim().slice(0, 60);
    const coverBg = String(body.coverBg || '#E6E0D4');
    const coverDepth = Number(body.coverDepth || 0);
    const coverLayout = ['corner', 'center', 'full'].includes(body.coverLayout) ? body.coverLayout : 'corner';
    const coverImg = String(body.coverImg || 'sample:sea');
    const spreads =
      Array.isArray(body.spreads) && body.spreads.length
        ? body.spreads
        : [{ left: { empty: true, photos: [], stickers: [] }, right: { empty: true, photos: [], stickers: [] } }];

    await db
      .prepare(
        `INSERT INTO books (id, user_id, title, sub, cover_bg, cover_depth, cover_layout, cover_img, spreads_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(id, user.id, title, sub, coverBg, coverDepth, coverLayout, coverImg, JSON.stringify(spreads), now, now)
      .run();

    const created = await db.prepare('SELECT * FROM books WHERE id = ?').bind(id).first();
    return jsonResponse(201, { book: serializeBook(created) });
  }

  const bookMatch = pathname.match(/^\/api\/books\/([a-zA-Z0-9_-]+)$/);
  if (bookMatch) {
    const bookId = bookMatch[1];
    const row = await db.prepare('SELECT * FROM books WHERE id = ?').bind(bookId).first();
    if (!row) return jsonResponse(404, { error: '纪念册不存在' });

    if (method === 'GET') {
      const isOwner = row.user_id === user.id;
      if (!isOwner && !(await areFriends(db, user.id, row.user_id))) {
        return jsonResponse(403, { error: '无权查看此私密纪念册' });
      }
      return jsonResponse(200, { book: serializeBook(row), readOnly: !isOwner });
    }

    if (method === 'PUT') {
      if (row.user_id !== user.id) {
        return jsonResponse(403, { error: '好友书架为只读模式，不可修改' });
      }
      const body = await readJsonBody(request);
      const now = new Date().toISOString();
      const title = body.title !== undefined ? String(body.title).slice(0, 60) : row.title;
      const sub = body.sub !== undefined ? String(body.sub).slice(0, 60) : row.sub;
      const coverBg = body.coverBg !== undefined ? String(body.coverBg) : row.cover_bg;
      const coverDepth = body.coverDepth !== undefined ? Number(body.coverDepth) : row.cover_depth;
      const coverLayout = ['corner', 'center', 'full'].includes(body.coverLayout)
        ? body.coverLayout
        : row.cover_layout;
      const coverImg = body.coverImg !== undefined ? String(body.coverImg) : row.cover_img;
      const spreadsJson = Array.isArray(body.spreads) ? JSON.stringify(body.spreads) : row.spreads_json;

      await db
        .prepare(
          `UPDATE books
           SET title = ?, sub = ?, cover_bg = ?, cover_depth = ?, cover_layout = ?, cover_img = ?, spreads_json = ?, updated_at = ?
           WHERE id = ? AND user_id = ?`
        )
        .bind(title, sub, coverBg, coverDepth, coverLayout, coverImg, spreadsJson, now, bookId, user.id)
        .run();

      const updated = await db.prepare('SELECT * FROM books WHERE id = ?').bind(bookId).first();
      return jsonResponse(200, { book: serializeBook(updated) });
    }

    if (method === 'DELETE') {
      if (row.user_id !== user.id) {
        return jsonResponse(403, { error: '仅作者本人可删除纪念册' });
      }
      await db.prepare('DELETE FROM books WHERE id = ? AND user_id = ?').bind(bookId, user.id).run();
      return jsonResponse(200, { ok: true });
    }
  }

  // ---- FRIENDS & PRIVACY ----
  if (method === 'GET' && pathname === '/api/friends') {
    const { results: friendRows = [] } = await db
      .prepare(
        `SELECT u.id, u.short_id, u.nickname, u.avatar_bg, fr.updated_at AS since,
                (SELECT COUNT(*) FROM books b WHERE b.user_id = u.id) AS book_count
         FROM friend_requests fr
         JOIN users u ON u.id = CASE WHEN fr.from_user_id = ? THEN fr.to_user_id ELSE fr.from_user_id END
         WHERE fr.status = 'accepted' AND (fr.from_user_id = ? OR fr.to_user_id = ?)
         ORDER BY fr.updated_at DESC`
      )
      .bind(user.id, user.id, user.id)
      .all();

    const { results: incomingRows = [] } = await db
      .prepare(
        `SELECT fr.id, fr.note, fr.created_at, u.short_id, u.nickname, u.avatar_bg
         FROM friend_requests fr
         JOIN users u ON u.id = fr.from_user_id
         WHERE fr.to_user_id = ? AND fr.status = 'pending'
         ORDER BY fr.created_at DESC`
      )
      .bind(user.id)
      .all();

    const { results: outgoingRows = [] } = await db
      .prepare(
        `SELECT fr.id, fr.note, fr.status, fr.created_at, u.short_id, u.nickname, u.avatar_bg
         FROM friend_requests fr
         JOIN users u ON u.id = fr.to_user_id
         WHERE fr.from_user_id = ? AND fr.status = 'pending'
         ORDER BY fr.created_at DESC`
      )
      .bind(user.id)
      .all();

    return jsonResponse(200, {
      friends: friendRows.map((f) => ({
        shortId: f.short_id,
        nickname: f.nickname,
        avatarBg: f.avatar_bg,
        bookCount: Number(f.book_count || 0),
        since: f.since
      })),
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
    const body = await readJsonBody(request);
    const targetShortId = String(body.targetShortId || '').trim().toUpperCase();
    const note = String(body.note || '').trim().slice(0, 80);

    if (!targetShortId) return jsonResponse(400, { error: '请输入好友唯一 ID（如 ZN-30916）' });

    const target = await db
      .prepare('SELECT id, short_id, nickname, avatar_bg FROM users WHERE UPPER(short_id) = ?')
      .bind(targetShortId)
      .first();
    if (!target) return jsonResponse(404, { error: `未找到用户 ID：${targetShortId}` });
    if (target.id === user.id) return jsonResponse(400, { error: '不能添加自己为好友' });

    if (await areFriends(db, user.id, target.id)) {
      return jsonResponse(409, { error: `你与 ${target.nickname} (${target.short_id}) 已经是好友了` });
    }

    const now = new Date().toISOString();
    const reverse = await db
      .prepare('SELECT * FROM friend_requests WHERE from_user_id = ? AND to_user_id = ?')
      .bind(target.id, user.id)
      .first();
    if (reverse && reverse.status === 'pending') {
      await db
        .prepare("UPDATE friend_requests SET status = 'accepted', updated_at = ? WHERE id = ?")
        .bind(now, reverse.id)
        .run();
      return jsonResponse(200, {
        autoAccepted: true,
        message: `对方已向你发出邀请，已自动成为好友（${target.nickname}）`
      });
    }

    const existing = await db
      .prepare('SELECT * FROM friend_requests WHERE from_user_id = ? AND to_user_id = ?')
      .bind(user.id, target.id)
      .first();
    if (existing) {
      if (existing.status === 'pending') {
        return jsonResponse(409, { error: '已向对方发送过邀请，等待对方同意中' });
      }
      await db
        .prepare("UPDATE friend_requests SET status = 'pending', note = ?, updated_at = ? WHERE id = ?")
        .bind(note || '想互看彼此的纪念册书架~', now, existing.id)
        .run();
    } else {
      await db
        .prepare(
          `INSERT INTO friend_requests (from_user_id, to_user_id, note, status, created_at, updated_at)
           VALUES (?, ?, ?, 'pending', ?, ?)`
        )
        .bind(user.id, target.id, note || '想互看彼此的纪念册书架~', now, now)
        .run();
    }

    return jsonResponse(201, {
      ok: true,
      message: `已向 ${target.nickname} (${target.short_id}) 发送查看书架邀请`
    });
  }

  const respondMatch = pathname.match(/^\/api\/friends\/requests\/(\d+)\/respond$/);
  if (method === 'POST' && respondMatch) {
    const reqId = Number(respondMatch[1]);
    const body = await readJsonBody(request);
    const action = body.action;
    if (action !== 'accept' && action !== 'reject') {
      return jsonResponse(400, { error: '无效操作' });
    }
    const row = await db
      .prepare('SELECT * FROM friend_requests WHERE id = ? AND to_user_id = ?')
      .bind(reqId, user.id)
      .first();
    if (!row) return jsonResponse(404, { error: '邀请记录不存在' });
    const now = new Date().toISOString();
    const newStatus = action === 'accept' ? 'accepted' : 'rejected';
    await db
      .prepare('UPDATE friend_requests SET status = ?, updated_at = ? WHERE id = ?')
      .bind(newStatus, now, reqId)
      .run();
    return jsonResponse(200, { ok: true, status: newStatus });
  }

  const friendBooksMatch = pathname.match(/^\/api\/friends\/([A-Za-z0-9-]+)\/books$/);
  if (method === 'GET' && friendBooksMatch) {
    const shortId = friendBooksMatch[1].toUpperCase();
    const friend = await db
      .prepare('SELECT id, short_id, nickname, avatar_bg FROM users WHERE UPPER(short_id) = ?')
      .bind(shortId)
      .first();
    if (!friend) return jsonResponse(404, { error: '好友不存在' });
    if (!(await areFriends(db, user.id, friend.id))) {
      return jsonResponse(403, { error: '对方尚未同意你的查看邀请，无法访问其书架' });
    }
    const { results = [] } = await db
      .prepare('SELECT * FROM books WHERE user_id = ? ORDER BY updated_at DESC')
      .bind(friend.id)
      .all();
    return jsonResponse(200, {
      friend: { shortId: friend.short_id, nickname: friend.nickname, avatarBg: friend.avatar_bg },
      books: results.map(serializeBook),
      readOnly: true
    });
  }

  const removeFriendMatch = pathname.match(/^\/api\/friends\/([A-Za-z0-9-]+)$/);
  if (method === 'DELETE' && removeFriendMatch) {
    const shortId = removeFriendMatch[1].toUpperCase();
    const friend = await db.prepare('SELECT id FROM users WHERE UPPER(short_id) = ?').bind(shortId).first();
    if (!friend) return jsonResponse(404, { error: '好友不存在' });
    await db
      .prepare(
        `DELETE FROM friend_requests
         WHERE (from_user_id = ? AND to_user_id = ?) OR (from_user_id = ? AND to_user_id = ?)`
      )
      .bind(user.id, friend.id, friend.id, user.id)
      .run();
    return jsonResponse(200, { ok: true });
  }

  return jsonResponse(404, { error: '接口不存在' });
}

export default {
  async fetch(request, env, ctx) {
    try {
      const url = new URL(request.url);
      const { pathname } = url;

      if (pathname.startsWith('/uploads/')) {
        const res = await handleServeUpload(request, env, pathname);
        if (res.status === 200 && request.method === 'GET') {
          const cache = caches.default;
          const cacheKey = new Request(request.url, { method: 'GET' });
          ctx.waitUntil(cache.put(cacheKey, res.clone()));
        }
        return res;
      }

      if (pathname.startsWith('/api/')) {
        return await handleApi(request, env, url, ctx);
      }

      if (env.ASSETS) {
        return env.ASSETS.fetch(request);
      }
      return new Response('Not Found', { status: 404 });
    } catch (err) {
      return jsonResponse(500, { error: err?.message || '服务器内部错误' });
    }
  }
};
