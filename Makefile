.PHONY: fmt lint test run build image scan-secrets scan-go scan-npm scan-image

IMAGE ?= cicd-demo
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

scan-secrets:
	gitleaks git --redact --no-banner --verbose .

scan-go:
	go tool govulncheck ./cmd/... ./internal/...

scan-npm:
	npm --prefix frontend audit --audit-level=high

scan-image: image
	trivy image --scanners vuln --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 "$(IMAGE)"
