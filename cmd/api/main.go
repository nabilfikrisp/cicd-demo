package main

import (
	"cmp"
	"context"
	_ "embed"
	"log"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"

	"github.com/nabilfikrisp/cicd-demo/internal/database"
	"github.com/nabilfikrisp/cicd-demo/internal/httpserver"
	"github.com/nabilfikrisp/cicd-demo/internal/httpserver/middleware/ratelimit"
	"github.com/nabilfikrisp/cicd-demo/internal/modules/service/handler"
	"github.com/nabilfikrisp/cicd-demo/internal/modules/service/repository/postgres"
	"github.com/nabilfikrisp/cicd-demo/internal/modules/service/usecase"
)

//go:embed VERSION
var versionFile string

var version string
var commit = "unknown"

func main() {
	log.SetOutput(os.Stdout)
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	err := run(ctx)
	stop()
	if err != nil {
		log.Fatal(err)
	}
}

func run(ctx context.Context) error {
	settings, err := loadConfig()
	if err != nil {
		return err
	}
	db, err := database.Open(settings.databaseURL)
	if err != nil {
		return err
	}
	defer func() {
		if err := db.Close(); err != nil {
			log.Printf("close database: %v", err)
		}
	}()
	repository := postgres.NewServiceRepository(db)
	services := usecase.NewServiceUsecase(repository)
	serviceHandler := handler.NewServiceHandler(services)
	clientIP := ratelimit.NewClientIP(settings.trustedProxies)
	limiter := ratelimit.New(60, time.Minute)
	apiMiddleware := limiter.Middleware(clientIP.Key)
	buildVersion := cmp.Or(version, strings.TrimSpace(versionFile))
	router := httpserver.NewRouter(serviceHandler, apiMiddleware, repository.CheckReadiness,
		buildVersion, commit, settings.frontendDir)

	workerCtx, stopWorker := context.WithCancel(ctx)
	defer stopWorker()
	go runWorker(workerCtx, services, limiter, catalogClearInterval, visitorSweepInterval)
	return serveHTTP(ctx, newServer(settings.address, router))
}
