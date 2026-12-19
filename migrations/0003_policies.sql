-- Public policy documents. The PDF itself lives in the R2 bucket "policies" (binding BUCKET);
-- this table only holds its details and where it is (r2_key). Never store file contents here.
CREATE TABLE policies (
  id             TEXT PRIMARY KEY,            -- uuid
  title          TEXT NOT NULL,
  slug           TEXT UNIQUE NOT NULL,
  category       TEXT,
  tags           TEXT,                        -- comma separated
  effective_date TEXT,                        -- ISO date, e.g. 2026-04-01
  version        TEXT,
  r2_key         TEXT NOT NULL UNIQUE,        -- e.g. policies/2026/privacy-policy-v3.pdf
  file_size      INTEGER,
  content_text   TEXT,                        -- text taken from the PDF, for search
  created_at     TEXT DEFAULT (datetime('now')),
  updated_at     TEXT DEFAULT (datetime('now'))
);
CREATE INDEX idx_policies_category ON policies(category);
CREATE INDEX idx_policies_effective_date ON policies(effective_date);

-- Full-text index over the table above. It keeps no copy of the text (content='policies'),
-- only the index, so the text is stored once. "porter" lets "policies" find "policy".
CREATE VIRTUAL TABLE policies_fts USING fts5(
  title, tags, content_text,
  content='policies', content_rowid='rowid',
  tokenize='porter unicode61 remove_diacritics 2'
);

-- Keep the index in step with the table.
CREATE TRIGGER policies_ai AFTER INSERT ON policies BEGIN
  INSERT INTO policies_fts(rowid, title, tags, content_text) VALUES (new.rowid, new.title, new.tags, new.content_text);
END;

CREATE TRIGGER policies_ad AFTER DELETE ON policies BEGIN
  INSERT INTO policies_fts(policies_fts, rowid, title, tags, content_text) VALUES ('delete', old.rowid, old.title, old.tags, old.content_text);
END;

CREATE TRIGGER policies_au AFTER UPDATE ON policies BEGIN
  INSERT INTO policies_fts(policies_fts, rowid, title, tags, content_text) VALUES ('delete', old.rowid, old.title, old.tags, old.content_text);
  INSERT INTO policies_fts(rowid, title, tags, content_text) VALUES (new.rowid, new.title, new.tags, new.content_text);
END;
