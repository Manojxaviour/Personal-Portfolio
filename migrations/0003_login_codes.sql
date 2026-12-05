-- One-time sign-in codes for the CMS. Only a hash of each code is stored.
CREATE TABLE IF NOT EXISTS login_codes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code_hash TEXT NOT NULL,
  expires_at INTEGER NOT NULL,          -- unix ms
  attempts INTEGER NOT NULL DEFAULT 0,  -- wrong guesses so far
  created_at INTEGER NOT NULL           -- unix ms
);
