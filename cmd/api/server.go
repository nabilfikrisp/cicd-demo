package main

import (
	"cmp"
	"context"
	"errors"
	"log"
	"net"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/nabilfikrisp/cicd-demo/internal/httpserver"
	"github.com/nabilfikrisp/cicd-demo/internal/modules/service/handler"
)

func newServer(serviceHandler *handler.ServiceHandler, createMiddleware gin.HandlerFunc) *http.Server {
	port := os.Getenv("PORT")
	if port == "" {
		port = "3003"
	}
	frontendDir := os.Getenv("FRONTEND_DIR")
	if frontendDir == "" {
		frontendDir = "frontend/dist"
	}
	buildVersion := cmp.Or(version, strings.TrimSpace(versionFile))
	return &http.Server{
		Addr:              net.JoinHostPort(os.Getenv("BIND_HOST"), port),
		Handler:           httpserver.NewRouter(serviceHandler, createMiddleware, buildVersion, commit, frontendDir),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       15 * time.Second,
		WriteTimeout:      15 * time.Second,
	}
}

func run(ctx context.Context, server *http.Server) {
	go func() {
		log.Printf("listening on %s", server.Addr)
		if err := server.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Fatalf("server: %v", err)
		}
	}()
	<-ctx.Done()
	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := server.Shutdown(shutdownCtx); err != nil {
		log.Printf("shutdown: %v", err)
	}
}
