import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { seedDemoData } from './seed.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const ROOT_DIR = path.resolve(__dirname, '..');
export const DATA_DIR = path.join(ROOT_DIR, 'data');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
export const DB_PATH = path.join(DATA_DIR, 'zine.db');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    short_id TEXT UNIQUE NOT NULL,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    nickname TEXT NOT NULL,
    avatar_bg TEXT NOT NULL DEFAULT '#B4E1D8',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS friend_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    from_user_id INTEGER NOT NULL,
    to_user_id INTEGER NOT NULL,
    note TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'pending',
    from_perm TEXT NOT NULL DEFAULT 'read',
    to_perm TEXT NOT NULL DEFAULT 'read',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (from_user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (to_user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE(from_user_id, to_user_id)
  );

  CREATE TABLE IF NOT EXISTS books (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    sub TEXT NOT NULL DEFAULT '',
    cover_bg TEXT NOT NULL DEFAULT '#FFFADE',
    cover_depth INTEGER NOT NULL DEFAULT 0,
    cover_layout TEXT NOT NULL DEFAULT 'corner',
    cover_img TEXT NOT NULL DEFAULT '',
    spreads_json TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS upload_assets (
    filename TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    orphaned_at TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_books_user ON books(user_id, updated_at DESC);
  CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
  CREATE INDEX IF NOT EXISTS idx_freq_to ON friend_requests(to_user_id, status);
  CREATE INDEX IF NOT EXISTS idx_freq_from ON friend_requests(from_user_id, status);
  CREATE INDEX IF NOT EXISTS idx_upload_assets_orphan ON upload_assets(orphaned_at);
  CREATE INDEX IF NOT EXISTS idx_upload_assets_user_created ON upload_assets(user_id, created_at);
`);

// Idempotent migration for existing databases lacking friend permission columns
const freqColumns = db.prepare('PRAGMA table_info(friend_requests)').all().map((c) => c.name);
if (!freqColumns.includes('from_perm')) {
  db.exec("ALTER TABLE friend_requests ADD COLUMN from_perm TEXT NOT NULL DEFAULT 'read'");
}
if (!freqColumns.includes('to_perm')) {
  db.exec("ALTER TABLE friend_requests ADD COLUMN to_perm TEXT NOT NULL DEFAULT 'read'");
}

seedDemoData(db);

export function getBookPermission(viewerId, ownerId) {
  if (!viewerId || !ownerId) return 'none';
  if (viewerId === ownerId) return 'owner';
  const row = db.prepare(`
    SELECT from_user_id, to_user_id, from_perm, to_perm
    FROM friend_requests
    WHERE status = 'accepted'
      AND ((from_user_id = ? AND to_user_id = ?) OR (from_user_id = ? AND to_user_id = ?))
    LIMIT 1
  `).get(ownerId, viewerId, viewerId, ownerId);
  if (!row) return 'none';
  const perm = row.from_user_id === ownerId ? row.from_perm : row.to_perm;
  return perm === 'edit' ? 'edit' : 'read';
}

export function areFriends(userIdA, userIdB) {
  if (!userIdA || !userIdB) return false;
  if (userIdA === userIdB) return true;
  return getBookPermission(userIdA, userIdB) !== 'none';
}

export function serializeBook(row) {
  let spreads = [];
  try {
    spreads = JSON.parse(row.spreads_json || '[]');
  } catch {
    spreads = [{ left: { empty: true, photos: [] }, right: { empty: true, photos: [] } }];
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

// =========================================================================
// SAFE, UNDO-FRIENDLY REFERENCE-COUNTED UPLOAD ASSET STORAGE GC
// =========================================================================
export const ORPHAN_GRACE_MS = 10 * 60 * 1000; // 10 min Undo grace window
export const DRAFT_TTL_MS = 30 * 60 * 1000;    // 30 min abandoned draft TTL

export function extractUploadFilename(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed.startsWith('/uploads/')) return null;
  const raw = trimmed.slice('/uploads/'.length).split(/[?#]/)[0];
  if (!raw || raw.includes('/') || raw.includes('\\') || raw === '.' || raw === '..') return null;
  if (!/^[a-zA-Z0-9._-]+$/.test(raw)) return null;
  return raw;
}

export function extractBookUploadFilenames(coverImg, spreadsJsonOrArray) {
  const files = new Set();
  const addVal = (v) => {
    const f = extractUploadFilename(v);
    if (f) files.add(f);
  };
  addVal(coverImg);

  let spreads = spreadsJsonOrArray;
  if (typeof spreads === 'string') {
    try {
      spreads = JSON.parse(spreads);
    } catch {
      spreads = [];
    }
  }
  if (Array.isArray(spreads)) {
    for (const sp of spreads) {
      if (!sp || typeof sp !== 'object') continue;
      for (const side of ['left', 'right']) {
        const page = sp[side];
        if (!page || typeof page !== 'object') continue;
        if (Array.isArray(page.photos)) {
          for (const ph of page.photos) {
            if (!ph || typeof ph !== 'object') continue;
            addVal(ph.img);
            addVal(ph.origImg);
          }
        }
      }
    }
  }
  return files;
}

export function isFilenameReferencedByBooks(database, filename) {
  if (!filename) return false;
  const likePattern = `%${filename}%`;
  const rows = database
    .prepare('SELECT cover_img, spreads_json FROM books WHERE cover_img LIKE ? OR spreads_json LIKE ?')
    .all(likePattern, likePattern);
  for (const row of rows) {
    if (extractBookUploadFilenames(row.cover_img, row.spreads_json).has(filename)) {
      return true;
    }
  }
  return false;
}

export function registerUploadedAsset(database, filename, userId, nowIso = new Date().toISOString()) {
  if (!filename || !userId) return;
  database
    .prepare(
      `INSERT OR REPLACE INTO upload_assets (filename, user_id, created_at, orphaned_at)
       VALUES (?, ?, ?, NULL)`
    )
    .run(filename, userId, nowIso);
}

export function markAssetsAttached(database, filenames) {
  if (!filenames) return;
  const stmt = database.prepare('UPDATE upload_assets SET orphaned_at = NULL WHERE filename = ?');
  for (const filename of filenames) {
    stmt.run(filename);
  }
}

export function reconcileBookUpdateAssets(
  database,
  ownerUserId,
  prevFilenames,
  nextFilenames,
  nowIso = new Date().toISOString()
) {
  // 1. Any file now present in the book (including Ctrl+Z Undo restored photos) is un-orphaned
  markAssetsAttached(database, nextFilenames);

  // 2. Any file removed from the book and unreferenced by other books enters Undo grace window
  const markedOrphans = [];
  for (const filename of prevFilenames) {
    if (nextFilenames.has(filename)) continue;
    if (isFilenameReferencedByBooks(database, filename)) continue;
    const existing = database.prepare('SELECT filename FROM upload_assets WHERE filename = ?').get(filename);
    if (existing) {
      database.prepare('UPDATE upload_assets SET orphaned_at = ? WHERE filename = ?').run(nowIso, filename);
    } else if (ownerUserId) {
      // Also track legacy pre-v2 uploads so they get cleaned after grace window
      database
        .prepare(
          `INSERT OR IGNORE INTO upload_assets (filename, user_id, created_at, orphaned_at)
           VALUES (?, ?, ?, ?)`
        )
        .run(filename, ownerUserId, nowIso, nowIso);
    }
    markedOrphans.push(filename);
  }
  return markedOrphans;
}

export function cleanupBookDeletedAssets(database, bookFilenames, deletePhysicalFile) {
  const deleted = [];
  for (const filename of bookFilenames) {
    if (isFilenameReferencedByBooks(database, filename)) continue;
    try {
      deletePhysicalFile(filename);
    } catch {
      // ignore fs unlink errors
    }
    database.prepare('DELETE FROM upload_assets WHERE filename = ?').run(filename);
    deleted.push(filename);
  }
  return deleted;
}

export function sweepExpiredOrphans(database, deletePhysicalFile, opts = {}) {
  const nowMs = opts.nowMs ?? Date.now();
  const orphanGraceMs = opts.orphanGraceMs ?? ORPHAN_GRACE_MS;
  const draftTtlMs = opts.draftTtlMs ?? DRAFT_TTL_MS;
  const limit = opts.limit ?? 50;

  const orphanCutoff = new Date(nowMs - orphanGraceMs).toISOString();
  const draftCutoff = new Date(nowMs - draftTtlMs).toISOString();

  const rows = database
    .prepare(
      `SELECT filename, orphaned_at FROM upload_assets ua
       WHERE (ua.orphaned_at IS NOT NULL AND ua.orphaned_at <= ?)
          OR (
            ua.orphaned_at IS NULL
            AND ua.created_at <= ?
            AND NOT EXISTS (
              SELECT 1 FROM books b
              WHERE b.cover_img LIKE '%' || ua.filename || '%'
                 OR b.spreads_json LIKE '%' || ua.filename || '%'
            )
          )
       LIMIT ?`
    )
    .all(orphanCutoff, draftCutoff, limit);

  const deleted = [];
  for (const row of rows) {
    if (isFilenameReferencedByBooks(database, row.filename)) {
      if (row.orphaned_at) {
        database.prepare('UPDATE upload_assets SET orphaned_at = NULL WHERE filename = ?').run(row.filename);
      }
      continue;
    }
    try {
      deletePhysicalFile(row.filename);
    } catch {
      // ignore fs errors
    }
    database.prepare('DELETE FROM upload_assets WHERE filename = ?').run(row.filename);
    deleted.push(row.filename);
  }
  return deleted;
}

export function cleanupOwnedDraftAssets(database, userId, urls, deletePhysicalFile) {
  if (!Array.isArray(urls) || !urls.length) return [];
  const uniqueNames = new Set();
  for (const u of urls.slice(0, 60)) {
    const f = extractUploadFilename(u);
    if (f) uniqueNames.add(f);
  }

  const deleted = [];
  for (const filename of uniqueNames) {
    const asset = database.prepare('SELECT user_id FROM upload_assets WHERE filename = ?').get(filename);
    if (!asset || Number(asset.user_id) !== Number(userId)) continue;
    if (isFilenameReferencedByBooks(database, filename)) continue;
    try {
      deletePhysicalFile(filename);
    } catch {
      // ignore fs errors
    }
    database.prepare('DELETE FROM upload_assets WHERE filename = ?').run(filename);
    deleted.push(filename);
  }
  return deleted;
}
