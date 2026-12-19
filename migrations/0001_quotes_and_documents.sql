-- One row per "Get a Quote" request. Times are Indian Standard Time.
CREATE TABLE quotes (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  reference        TEXT GENERATED ALWAYS AS (printf('Q-%05d', id)) VIRTUAL,
  submitted_at_ist TEXT NOT NULL DEFAULT (strftime('%Y-%m-%d %H:%M', 'now', '+330 minutes')),
  mobile_number    TEXT NOT NULL,
  has_claim        TEXT NOT NULL CHECK (has_claim IN ('Yes', 'No')),
  -- *_name is what the customer called the file; *_location is where it sits in file storage.
  vehicle_rc_name     TEXT,
  vehicle_rc_location TEXT,
  policy_name         TEXT,
  policy_location     TEXT
);

-- One row per document uploaded by the Insurax team in /admin.
CREATE TABLE documents (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  reference       TEXT GENERATED ALWAYS AS (printf('D-%05d', id)) VIRTUAL,
  uploaded_at_ist TEXT NOT NULL DEFAULT (strftime('%Y-%m-%d %H:%M', 'now', '+330 minutes')),
  title           TEXT NOT NULL,
  policy_number   TEXT,
  file_name       TEXT NOT NULL,
  file_location   TEXT NOT NULL UNIQUE,
  -- Policy number plus the document's own text, capitals and digits only, so that
  -- 3001/1234-56 is found however it is typed. Used by search, not meant for reading.
  search_text     TEXT NOT NULL DEFAULT ''
);
