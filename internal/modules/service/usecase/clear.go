package usecase

import "context"

func (u *ServiceUsecase) Clear(ctx context.Context) error {
	return u.repository.Clear(ctx)
}
