-- +goose Up
CREATE TABLE catalog.services (
    id uuid PRIMARY KEY,
    name varchar(200) COLLATE "C" NOT NULL,
    description varchar(1000) NOT NULL,
    CONSTRAINT services_name_key UNIQUE (name)
);
GRANT SELECT, INSERT ON catalog.services TO catalog_app;

-- +goose Down
DROP TABLE catalog.services;
