package postgres

import (
	"context"
	"database/sql"
	"errors"
	"fmt"

	"github.com/jackc/pgx/v5/pgconn"
	"github.com/nabilfikrisp/cicd-demo/internal/modules/service/contract"
	"github.com/nabilfikrisp/cicd-demo/internal/modules/service/domain"
)

type ServiceRepository struct{ db *sql.DB }

var _ contract.Repository = (*ServiceRepository)(nil)

func NewServiceRepository(db *sql.DB) *ServiceRepository {
	return &ServiceRepository{db: db}
}

func (r *ServiceRepository) CheckReadiness(ctx context.Context) error {
	// Verify the required schema and permissions without reading or writing rows.
	var ready bool
	err := r.db.QueryRowContext(ctx, `SELECT
		has_schema_privilege('catalog', 'USAGE') AND
		has_table_privilege('catalog.services', 'SELECT') AND
		has_table_privilege('catalog.services', 'INSERT') AND
		has_table_privilege('catalog.services', 'DELETE') AND
		has_column_privilege('catalog.services', 'is_featured', 'SELECT')`).Scan(&ready)
	if err != nil {
		return err
	}
	if !ready {
		return errors.New("insufficient catalog privileges")
	}
	return nil
}

func (r *ServiceRepository) Create(ctx context.Context, service domain.Service) (domain.Service, error) {
	err := r.db.QueryRowContext(ctx,
		`INSERT INTO catalog.services (id, name, description) VALUES ($1, $2, $3) RETURNING is_featured`,
		service.ID, service.Name, service.Description,
	).Scan(&service.IsFeatured)
	if pgErr, ok := errors.AsType[*pgconn.PgError](err); ok && pgErr.Code == "23505" && pgErr.ConstraintName == "services_name_key" {
		return domain.Service{}, domain.ErrServiceAlreadyExists
	}
	if err != nil {
		return domain.Service{}, fmt.Errorf("insert service: %w", err)
	}
	return service, nil
}

func (r *ServiceRepository) List(ctx context.Context) ([]domain.Service, error) {
	rows, err := r.db.QueryContext(ctx, `SELECT id::text, name, description, is_featured FROM catalog.services ORDER BY name`)
	if err != nil {
		return nil, fmt.Errorf("query services: %w", err)
	}
	defer func() { _ = rows.Close() }()
	services := make([]domain.Service, 0)
	for rows.Next() {
		var service domain.Service
		if err := rows.Scan(&service.ID, &service.Name, &service.Description, &service.IsFeatured); err != nil {
			return nil, fmt.Errorf("scan service: %w", err)
		}
		services = append(services, service)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("read services: %w", err)
	}
	return services, nil
}

func (r *ServiceRepository) Clear(ctx context.Context) error {
	if _, err := r.db.ExecContext(ctx, `DELETE FROM catalog.services`); err != nil {
		return fmt.Errorf("delete services: %w", err)
	}
	return nil
}
