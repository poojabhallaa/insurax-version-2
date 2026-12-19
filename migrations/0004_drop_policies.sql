-- Policy documents moved to Google Drive (see apps-script/README.md). This removes the
-- unused, empty policies table and search index that 0003 created.
DROP TRIGGER IF EXISTS policies_ai;
DROP TRIGGER IF EXISTS policies_ad;
DROP TRIGGER IF EXISTS policies_au;
DROP TABLE IF EXISTS policies_fts;
DROP TABLE IF EXISTS policies;
