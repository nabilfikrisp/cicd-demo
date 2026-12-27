\ir /bootstrap.sql

-- Local Docker Compose credentials only.
ALTER ROLE catalog_migrator PASSWORD 'catalog_migrator';
ALTER ROLE catalog_app PASSWORD 'catalog_app';
