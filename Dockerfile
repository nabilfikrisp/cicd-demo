FROM node:22-alpine AS frontend
WORKDIR /src
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM golang:1.27.5 AS go-base
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY internal/ ./internal/

FROM go-base AS build-migrate
COPY cmd/migrate/ ./cmd/migrate/
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /migrate ./cmd/migrate

FROM alpine:3.25 AS migrate
COPY --from=build-migrate /migrate /migrate
USER 65532:65532
ENTRYPOINT ["/migrate"]
CMD ["up"]

FROM go-base AS build
COPY cmd/api/ ./cmd/api/
ARG VERSION
ARG COMMIT=unknown
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w -X main.version=${VERSION} -X main.commit=${COMMIT}" -o /server ./cmd/api

FROM alpine:3.25
# Pick up Alpine fixes released after the base image was built.
RUN apk upgrade --no-cache
COPY --from=build /server /server
COPY --from=build-migrate /migrate /migrate
COPY --from=frontend /src/dist /frontend/dist
ENV GIN_MODE=release FRONTEND_DIR=/frontend/dist
USER 65532:65532
EXPOSE 3003
ENTRYPOINT ["/server"]
