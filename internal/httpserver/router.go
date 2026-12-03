package httpserver

import "github.com/gin-gonic/gin"

type ServiceHandlers interface {
	List(*gin.Context)
	Create(*gin.Context)
}

func NewRouter(services ServiceHandlers, apiMiddleware gin.HandlerFunc, version, commit, frontendDir string) *gin.Engine {
	r := gin.New()
	r.ForwardedByClientIP = false
	r.RedirectTrailingSlash = false
	r.Use(gin.Logger(), gin.Recovery())
	api := r.Group("/api")
	api.GET("/health", Health)
	api.GET("/version", Version(version, commit))
	api.Use(apiMiddleware)
	api.GET("/services", services.List)
	api.POST("/services", services.Create)
	r.GET("/health", Health)
	r.GET("/version", Version(version, commit))
	r.NoRoute(serveFrontend(frontendDir))
	return r
}
