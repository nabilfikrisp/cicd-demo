.PHONY: fmt lint test run build image

IMAGE ?= cicd-demo
VERSION ?= dev
COMMIT ?= unknown

fmt:
	go fmt ./cmd/... ./internal/...

lint:
	golangci-lint run ./cmd/... ./internal/...

test:
	go test -race ./cmd/... ./internal/...

run:
	go run ./cmd/api

build:
	go build -o bin/api ./cmd/api

image:
	docker build --build-arg VERSION="$(VERSION)" --build-arg COMMIT="$(COMMIT)" -t "$(IMAGE)" .
