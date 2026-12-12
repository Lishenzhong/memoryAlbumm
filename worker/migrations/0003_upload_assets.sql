CREATE TABLE IF NOT EXISTS upload_assets (
  filename TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  orphaned_at TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_upload_assets_orphan ON upload_assets(orphaned_at);
CREATE INDEX IF NOT EXISTS idx_upload_assets_user_created ON upload_assets(user_id, created_at);
