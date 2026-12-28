-- +goose Up
GRANT DELETE ON catalog.services TO catalog_app;

-- +goose Down
REVOKE DELETE ON catalog.services FROM catalog_app;
