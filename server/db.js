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

  CREATE INDEX IF NOT EXISTS idx_books_user ON books(user_id, updated_at DESC);
  CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
  CREATE INDEX IF NOT EXISTS idx_freq_to ON friend_requests(to_user_id, status);
  CREATE INDEX IF NOT EXISTS idx_freq_from ON friend_requests(from_user_id, status);
`);

seedDemoData(db);

export function areFriends(userIdA, userIdB) {
  if (!userIdA || !userIdB) return false;
  if (userIdA === userIdB) return true;
  const row = db.prepare(`
    SELECT 1 FROM friend_requests
    WHERE status = 'accepted'
      AND ((from_user_id = ? AND to_user_id = ?) OR (from_user_id = ? AND to_user_id = ?))
    LIMIT 1
  `).get(userIdA, userIdB, userIdB, userIdA);
  return Boolean(row);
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
