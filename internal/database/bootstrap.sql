-- Run as the database administrator in the Supabase SQL Editor.
-- Set passwords separately for new logins. Rerunning this preserves existing passwords.
BEGIN;

DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'catalog_migrator') THEN
        CREATE ROLE catalog_migrator LOGIN;
    END IF;
    IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'catalog_app') THEN
        CREATE ROLE catalog_app LOGIN;
    END IF;
END
$$;

CREATE SCHEMA IF NOT EXISTS catalog;
REVOKE ALL ON SCHEMA catalog FROM PUBLIC;
REVOKE CREATE ON SCHEMA catalog FROM catalog_app;
GRANT USAGE, CREATE ON SCHEMA catalog TO catalog_migrator;
GRANT USAGE ON SCHEMA catalog TO catalog_app;

COMMIT;
