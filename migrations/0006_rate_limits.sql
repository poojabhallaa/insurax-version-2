-- Counts sign-in and quote attempts per visitor per minute (5 allowed), replacing
-- Cloudflare's rate-limit feature, which only works for sites hosted on Cloudflare.
CREATE TABLE rate_limits (
  key     TEXT PRIMARY KEY,      -- "<login|quote>:<visitor address>:<minute>"
  count   INTEGER NOT NULL,
  expires INTEGER NOT NULL       -- Unix seconds; rows past this are deleted
);
