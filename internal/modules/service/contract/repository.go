package contract

import (
	"context"

	"github.com/nabilfikrisp/cicd-demo/internal/modules/service/domain"
)

type Repository interface {
	Create(context.Context, domain.Service) (domain.Service, error)
	List(context.Context) ([]domain.Service, error)
	Clear(context.Context) error
}
