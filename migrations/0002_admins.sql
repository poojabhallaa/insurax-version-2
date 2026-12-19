-- People who can sign in at /admin. The master account (is_master = 1) can add and
-- remove other admins and set their passwords. Passwords are never stored, only a
-- salted hash of them (password_hash), so nobody can read them back.
CREATE TABLE admins (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  email            TEXT NOT NULL UNIQUE COLLATE NOCASE,
  is_master        INTEGER NOT NULL DEFAULT 0 CHECK (is_master IN (0, 1)),
  password_hash    TEXT NOT NULL,
  -- Goes up whenever the password changes, which signs that admin out everywhere.
  session_version  INTEGER NOT NULL DEFAULT 1,
  added_by         TEXT,
  added_at_ist     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%d %H:%M', 'now', '+330 minutes')),
  last_sign_in_ist TEXT
);
