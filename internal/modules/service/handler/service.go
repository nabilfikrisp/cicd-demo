package handler

import (
	"context"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/nabilfikrisp/cicd-demo/internal/modules/service/domain"
)

type serviceUsecase interface {
	Create(context.Context, string, string) (domain.Service, error)
	List(context.Context) ([]domain.Service, error)
}

type ServiceHandler struct {
	services serviceUsecase
}

func NewServiceHandler(services serviceUsecase) *ServiceHandler {
	return &ServiceHandler{services: services}
}

type serviceResponse struct {
	ID          string `json:"id"`
	Name        string `json:"name"`
	Description string `json:"description"`
	IsFeatured  bool   `json:"is_featured"`
}

func toServiceResponse(service domain.Service) serviceResponse {
	return serviceResponse{
		ID:          service.ID,
		Name:        service.Name,
		Description: service.Description,
		IsFeatured:  service.IsFeatured,
	}
}

func (h *ServiceHandler) List(c *gin.Context) {
	result, err := h.services.List(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "internal server error"})
		return
	}
	response := make([]serviceResponse, 0, len(result))
	for _, service := range result {
		response = append(response, toServiceResponse(service))
	}
	c.JSON(http.StatusOK, response)
}
