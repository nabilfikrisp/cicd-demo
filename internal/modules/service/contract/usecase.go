package contract

import (
	"context"
	"github.com/nabilfikrisp/cicd-demo/internal/modules/service/domain"
)

type Usecase interface {
	Create(context.Context, string, string) (domain.Service, error)
	List(context.Context) ([]domain.Service, error)
}
