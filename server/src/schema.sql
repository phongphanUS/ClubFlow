CREATE TABLE IF NOT EXISTS accounts (
  id text PRIMARY KEY, name text NOT NULL, email text NOT NULL UNIQUE, role text NOT NULL
);
CREATE TABLE IF NOT EXISTS credentials (
  identifier text PRIMARY KEY, account_id text NOT NULL REFERENCES accounts, password_hash text NOT NULL
);
CREATE TABLE IF NOT EXISTS campaigns (
  id text PRIMARY KEY, details jsonb NOT NULL, setup jsonb NOT NULL
);
CREATE TABLE IF NOT EXISTS rooms (id text PRIMARY KEY, name text NOT NULL);
CREATE SEQUENCE IF NOT EXISTS application_number START WITH 4;
CREATE TABLE IF NOT EXISTS applications (
  id text PRIMARY KEY DEFAULT ('A' || regexp_replace(nextval('application_number')::text, '^([0-9])$', '0\1')),
  campaign_id text NOT NULL REFERENCES campaigns, owner_id text NOT NULL REFERENCES accounts,
  position_id text NOT NULL, status text NOT NULL CHECK (status IN ('submitted','shortlisted','rejected')),
  details jsonb NOT NULL, cv_key text NOT NULL, UNIQUE(campaign_id, owner_id, position_id)
);
