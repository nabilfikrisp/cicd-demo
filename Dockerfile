FROM node:22-alpine AS frontend
WORKDIR /src
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM golang:1.27.3 AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY cmd/ ./cmd/
COPY internal/ ./internal/
ARG VERSION=dev
ARG COMMIT=unknown
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w -X main.version=${VERSION} -X main.commit=${COMMIT}" -o /server ./cmd/api

FROM alpine:3.21
COPY --from=build /server /server
COPY --from=frontend /src/dist /frontend/dist
ENV GIN_MODE=release FRONTEND_DIR=/frontend/dist
USER 65532:65532
EXPOSE 3003
ENTRYPOINT ["/server"]
