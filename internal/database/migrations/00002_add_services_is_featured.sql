-- +goose Up
ALTER TABLE catalog.services
    ADD COLUMN is_featured boolean NOT NULL DEFAULT false;

-- +goose Down
ALTER TABLE catalog.services
    DROP COLUMN is_featured;
