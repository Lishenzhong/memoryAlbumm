ALTER TABLE friend_requests ADD COLUMN from_perm TEXT NOT NULL DEFAULT 'read';
ALTER TABLE friend_requests ADD COLUMN to_perm TEXT NOT NULL DEFAULT 'read';
