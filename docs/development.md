# Working on the catalog

[Back to the demo](../README.md) · [API](api.md) · [Database](database.md)

I use Compose when I want to see what happens during startup. If I'm changing a handler, it's quicker to leave PostgreSQL in Docker and run Go on my machine.

## Run the whole thing

```bash
docker compose up -d --build --wait
docker compose ps -a
curl -fsS http://localhost:3003/api/ready
```

Look for `db` and `app` to be healthy. The `migrate` container should say `Exited (0)`. If it exits with a different code, start with `docker compose logs migrate`.

The [Compose file](../compose.yml) binds both ports to loopback. If either is taken, try `APP_PORT=3004 POSTGRES_PORT=5433 docker compose up -d --build --wait`. Adjust the URLs below to match. Vite's [proxy](../frontend/vite.config.ts) expects the API on port 3003.

`docker compose down` keeps the named `catalog-data` volume. The earlier `postgres-data` volume is separate. Adding `-v` deletes the project's named volumes, including the local catalog.

## Run Go on the host

I use this when I want to put a breakpoint in a handler. Start from the repo root with Go 1.27.5 or later, Make and Docker Compose. Stop the Compose app first if it's already using port 3003.

```bash
docker compose up -d --wait db
MIGRATION_DATABASE_URL='postgresql://catalog_migrator:catalog_migrator@127.0.0.1:5432/catalog?sslmode=disable' go run ./cmd/migrate up
DATABASE_URL='postgresql://catalog_app:catalog_app@127.0.0.1:5432/catalog?sslmode=disable' make run
```

Those credentials and `sslmode=disable` are for the local database only. Go serves `frontend/dist` by default. Build the frontend first for a single origin, or use Vite below. `FRONTEND_DIR` selects another directory.

## Run Vite alongside Go

With the API running, open a second terminal. I use Node 22.13+ in the 22.x line. The project also supports 20.19+ in the 20.x line and Node 24+.

```bash
cd frontend
npm ci
npm run dev
```

Open the URL Vite prints. Requests under `/api` go to the Go server.

## Checks I run before pushing

| Directory   | Command                | What it covers                                              |
| ----------- | ---------------------- | ----------------------------------------------------------- |
| Repo root   | `make lint`            | Go lint with golangci-lint v2                               |
| Repo root   | `make test`            | Go tests with the race detector and an in-memory repository |
| Repo root   | `make scan-secrets`    | Secrets in the full Git history with Gitleaks               |
| Repo root   | `make scan-go`         | Known vulnerabilities in Go code the app calls              |
| Repo root   | `make scan-npm`        | Known vulnerabilities in npm packages                       |
| Repo root   | `make scan-image`      | Build the image and scan it with Trivy (high and critical)  |
| `frontend/` | `npm run format:check` | Prettier                                                    |
| `frontend/` | `npm run lint`         | ESLint                                                      |
| `frontend/` | `npm run build`        | TypeScript and the Vite production build                    |

The secret and image scans need Gitleaks and Trivy installed. `make fmt` and `npm run format` rewrite files. For SQL changes I also [exercise a real PostgreSQL database](database.md#try-a-migration-locally). The Go test suite can pass with a broken SQL query.

## Which build am I looking at?

Update [cmd/api/VERSION](../cmd/api/VERSION) before publishing a new application version. The API embeds that file at build time. The footer reads [`/api/version`](api.md#check-a-deployment).

```bash
make image COMMIT="$(git rev-parse HEAD)"
```

The default image name is `cicd-demo`. Pass `VERSION` to `make image` for a local override. Without `COMMIT` the local build reports `unknown`. A SHA on a local build can be misleading if the working tree has changes.

The release image sets `GIN_MODE=release`. Set `GIN_MODE=debug` when debugging locally. `PORT` defaults to 3003 and `BIND_HOST` defaults to all interfaces. The [VPS template](https://github.com/nabilfikrisp/cicd-infra/blob/main/project-templates/cicd-demo/compose.yml) restricts the listener to loopback.
