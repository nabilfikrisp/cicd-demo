package main

import (
	"context"
	_ "embed"
	"log"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/nabilfikrisp/cicd-demo/internal/httpserver/middleware/ratelimit"
	"github.com/nabilfikrisp/cicd-demo/internal/modules/service/handler"
	"github.com/nabilfikrisp/cicd-demo/internal/modules/service/repository/memory"
	"github.com/nabilfikrisp/cicd-demo/internal/modules/service/usecase"
)

//go:embed VERSION
var versionFile string

var version string
var commit = "unknown"

func main() {
	log.SetOutput(os.Stdout)
	proxies, err := ratelimit.ParseTrustedProxyCIDRs(os.Getenv("TRUSTED_PROXY_CIDRS"))
	if err != nil {
		log.Fatal(err)
	}
	repository := memory.NewServiceRepository()
	services := usecase.NewServiceUsecase(repository)
	serviceHandler := handler.NewServiceHandler(services)
	clientIP := ratelimit.NewClientIP(proxies)
	limiter := ratelimit.New(60, time.Minute)
	server := newServer(serviceHandler, limiter.Middleware(clientIP.Key))
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	go runWorker(ctx, services, limiter)
	run(ctx, server)
}
