-- The admin Documents tab was removed: policy documents live in Google Drive
-- (see apps-script/README.md). This removes its table, which was empty on the live site.
DROP TABLE IF EXISTS documents;
