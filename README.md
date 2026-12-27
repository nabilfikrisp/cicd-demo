# CI/CD Demo

A small service catalog for learning CI/CD and deployments. Go serves the browser UI and Gin API on the same origin and stores catalog entries in PostgreSQL. Docker Compose runs PostgreSQL locally. Production connects to PostgreSQL through `DATABASE_URL`. Deployment infrastructure lives in the separate [cicd-infra repository](https://github.com/nabilfikrisp/cicd-infra).

## CI/CD

The [CI workflow](.github/workflows/ci.yml) detects changed components and calls separate workflows for frontend lint, backend lint, and backend tests. Pull requests to `main` lint the changed components. Changes to workflow files or shared container files run both linters in parallel. Pushes to `main` run both linters and build the frontend. The Go race tests run after backend lint passes. These checks use read-only permissions and have no deployment credentials.

The `main` ruleset requires the `lint` and `test` checks. The `lint` check summarizes change detection and both lint jobs. The `test` check summarizes the backend tests on `main` and is skipped on pull requests. The ruleset also requires pull requests, blocks deletion and force pushes, and has no bypass actors or required approvals. Pull request creation is restricted to collaborators. Actions use version tags, which can move.

After both lint jobs and the in-memory Go race tests pass on `main`, the [publish workflow](.github/workflows/publish.yml) builds one image containing the frontend, API and migration command. CI publishes the full commit SHA and `main` tags to GHCR, joins Tailscale using GitHub OIDC and sends Arcane a redeploy request. HTTP 202 confirms that Arcane accepted the request. Check the deployment outcome in Arcane.

On the VPS, Compose runs `/migrate up` in a one-shot container before starting the new API container from the same image. A failed migration blocks the new API. The image has already been published by then. Inspect the `migrate` logs, fix the cause and redeploy. A single-instance deployment can interrupt service during replacement.

Publication and notification share a concurrency lock. A run checks that its commit is still the `main` branch head before pushing the moving tag. The lock ends when the publish job finishes, so a later run can update `:main` while Arcane is still processing the previous request. GitHub may replace pending runs. Only this workflow's publish job participates in the lock.

GitHub Actions uses `TS_OIDC_CLIENT_ID`, `TS_OIDC_AUDIENCE`, and `ARCANE_WEBHOOK_URL`. The Tailscale identity trusts this repository's `main` branch and has Auth Keys write access for `tag:runner`; the tailnet policy allows that tag to reach Arcane on TCP 443. The dashboard and webhook are private. Only the publish job has package write and OIDC permissions.

The GHCR package is public. If made private:

- The publish job can use `GITHUB_TOKEN` with `packages: write` while this repository's Actions retain package write access. Check the package's Actions access settings if publishing fails.
- Arcane needs credentials from an account with package access and a `read:packages` token. Configure them in Arcane and keep them outside Git. Other machines also need authentication. Private pulls through Arcane have not been tested.

### Tailscale OIDC subject

The first token exchange failed with HTTP 403 because the Tailscale credential expected a name-only GitHub subject, while GitHub sent the immutable subject containing the owner and repository IDs. For this repository's push to `main`, the matching subject is:

```text
repo:nabilfikrisp@79518623/cicd-demo@1471480995:ref:refs/heads/main
```

If token exchange fails, open the OIDC credential under Tailscale **Trust credentials**, select **View or Edit**, and check the latest error and the subject received from GitHub. Match the credential's subject to that value. GitHub's subject format varies with repository settings and the workflow context; a GitHub Actions environment, for example, changes the subject. See [GitHub's OIDC reference](https://docs.github.com/en/actions/reference/security/oidc#immutable-subject-claims).

### Arcane webhook URL

Arcane's webhook dialog may show a URL using its HTTP IP address and port. For `ARCANE_WEBHOOK_URL`, replace that origin with the private HTTPS hostname served by Tailscale, keeping Arcane's complete webhook path and token unchanged. For example:

```text
http://<arcane-ip>:<port>/<webhook-path-and-token>
https://<machine>.<tailnet>.ts.net/<webhook-path-and-token>
```

Tailscale Serve must route the HTTPS hostname on port 443 to Arcane's HTTP service. Check the existing configuration with `tailscale serve status`; see the [Tailscale Serve guide](https://tailscale.com/docs/solutions/host-private-server-docker) when setting it up. Keep the actual webhook URL and token in the GitHub secret, not in the repository or logs.

To roll back, set `APP_IMAGE_TAG` in the VPS Compose project to the full commit SHA of a known good release compatible with the current schema, then redeploy it through Arcane. The database keeps its applied migrations. Restore `APP_IMAGE_TAG=main` when ready to resume automated deployment.

## What's next

Test rollback and deliberately failed publication and notification in a live workflow. The failure paths have been checked locally with mocked commands. Dependency, image, and secret scanning will come later, so images aren't automatically checked for known vulnerabilities yet.

## Run and test

Requires Go 1.27.3 or later and Make. Linting also requires golangci-lint v2.

```bash
docker compose up --build
make test      # Runs in-memory tests with the race detector
make lint
```

Compose initializes PostgreSQL 17 on a new `catalog-data` volume. A one-shot `migrate` container runs `up` after PostgreSQL is healthy. The API starts after migration succeeds. Open `http://localhost:3003/`. The readiness check verifies access to the services table. Data survives restarts and `docker compose down`. The earlier `postgres-data` volume is separate.

For frontend development, use Node.js 20.19+ on the 20.x line, 22.13+ on the 22.x line, or 24+. Run `npm ci` and `npm run dev` from `frontend/` with Go running on port 3003. Vite proxies `/api` requests to Go. Run `npm run format` to format the frontend, `npm run format:check` to check formatting, `npm run lint` to lint, and `npm run build` to type-check and build it.

To run Go on the host with the default local database port, run these commands from the repository root.

```bash
docker compose up -d --wait db
MIGRATION_DATABASE_URL='postgresql://catalog_migrator:catalog_migrator@127.0.0.1:5432/catalog?sslmode=disable' go run ./cmd/migrate up
DATABASE_URL='postgresql://catalog_app:catalog_app@127.0.0.1:5432/catalog?sslmode=disable' make run
```

Go serves `frontend/dist` by default. Run `npm ci` and `npm run build` in `frontend/` to build it locally, or set `FRONTEND_DIR` to load a build from another directory.

Try the API:

```bash
curl -X POST http://localhost:3003/api/services \
  -H 'Content-Type: application/json' \
  -d '{"name":"billing-api","description":"Handles invoices"}'
curl http://localhost:3003/api/services
curl http://localhost:3003/api/health
curl http://localhost:3003/api/ready
curl http://localhost:3003/api/version
```

Names are required, unique among catalog records, case-sensitive, and limited to 200 characters. Descriptions are optional and limited to 1,000 characters. Catalog entries survive Go restarts.

Both service endpoints return a read-only `is_featured` boolean. Migration 2 defaults it to `false` for existing and new services. The catalog displays a star and “Featured” below the name when the flag is true. To try it locally, create `billing-api` as above, run the command below and refresh the catalog.

```bash
docker compose exec db psql -U catalog -d catalog -c "UPDATE catalog.services SET is_featured = true WHERE name = 'billing-api';"
```

Each visitor IP can make 60 catalog API requests per fixed one-minute window. `/api/health`, `/api/ready`, `/api/version`, and static assets are exempt. GET and POST requests share the same API budget. Every admitted request consumes one slot, including invalid or failed writes. Excess requests receive HTTP 429 with a JSON `error` and a `Retry-After` header in whole seconds, rounded up. Limiter keys are swept independently every minute.

### Database migrations

The [migration command](cmd/migrate/main.go) embeds the [versioned SQL files](internal/database/migrations). Goose uses a PostgreSQL session lock and tracks versions in `catalog.goose_db_version`. The API uses its own login and checks the table permissions at `/api/ready`.

| Command | Effect |
| --- | --- |
| `go run ./cmd/migrate up` | Apply all pending migrations using `MIGRATION_DATABASE_URL`. |
| `go run ./cmd/migrate down` | Revert the most recent migration manually using the same variable. Migration 1 drops the services table and its data. |

For the local Compose database, use `docker compose run --rm migrate up` or `docker compose run --rm migrate down`. Each migration needs both `-- +goose Up` and `-- +goose Down` sections. Grant the API only the table permissions it needs. Compose runs only `up` during deployment. Applied migrations persist if a later step fails, so keep changes compatible with the running image.

To check persistence locally, create an entry using the example above, run `docker compose restart app`, and check `/api/ready` and `/api/services`. Keep later migrations additive while the preceding release is a rollback target.

### Supabase setup

Before the first deployment, open the Supabase SQL Editor as `postgres` and run [bootstrap.sql](internal/database/bootstrap.sql). It creates the `catalog` schema and two login roles. New roles start without passwords. Rerunning the script preserves existing passwords.

In **Connect → Session pooler**, copy the host and project reference for port 5432. Goose needs session mode for its advisory lock. Download the database CA certificate in PEM format as `postgres-ca.crt`. To set passwords without saving them in the SQL editor history, open an administrator [psql session](https://supabase.com/docs/guides/database/psql) from your workstation.

```bash
psql 'host=POOLER_HOST port=5432 dbname=postgres user=postgres.PROJECT_REF sslmode=verify-full sslrootcert=postgres-ca.crt'
```

At the `psql` prompt, set a different password for each new role.

```text
\password catalog_migrator
\password catalog_app
```

On the VPS, put the certificate beside the live Compose file. Replace `PROJECT_REF` and `POOLER_HOST` below and percent-encode special characters in each password. Save the following values in separate files in the Arcane project directory.

| VPS file | Variable | Value |
| --- | --- | --- |
| `.env.migrate` | `MIGRATION_DATABASE_URL` | `postgresql://catalog_migrator.PROJECT_REF:PASSWORD@POOLER_HOST:5432/postgres?sslmode=verify-full&sslrootcert=/run/postgres/ca.crt` |
| `.env` | `DATABASE_URL` | `postgresql://catalog_app.PROJECT_REF:PASSWORD@POOLER_HOST:5432/postgres?sslmode=verify-full&sslrootcert=/run/postgres/ca.crt` |

The migrator can create objects in `catalog`. The API gets schema usage and the first migration grants `SELECT` and `INSERT` on `catalog.services`. Keep administrator credentials with the operator. Only the VPS needs the deployment database credentials. Review changes to the release image and migrations before merging because the VPS runs that code with these credentials. See [VPS setup](https://github.com/nabilfikrisp/cicd-infra#vps-deployment) for Arcane configuration.

### Cloudflare Tunnel

For the VPS setup in cicd-infra, Cloudflared uses host networking and forwards the public hostname to `http://127.0.0.1:3003`. With the app container also on host networking, configure its Compose service as follows and omit the `ports` mapping.

```yaml
network_mode: host
environment:
  BIND_HOST: 127.0.0.1
  TRUSTED_PROXY_CIDRS: 127.0.0.1/32
```

`BIND_HOST` defaults to all interfaces, and `PORT` defaults to `3003`. The application uses the immediate TCP peer's IP unless it matches an explicit CIDR in the comma-separated `TRUSTED_PROXY_CIDRS` setting and supplies a valid `CF-Connecting-IP` header. Trust only the connector's immediate peer address. With the loopback configuration, local host processes that reach the app can also supply this header. If the app stays on a Docker bridge with a loopback-only host port mapping, the immediate peer may be the bridge gateway. Verify the observed peer before configuring trust, and keep the origin private.

The `cmd/api/VERSION` file sets the application version. Update it before building or merging to `main` to publish a new version. To build an image with the current version and commit, run:

```bash
make image COMMIT="$(git rev-parse HEAD)"
```

`/api/version` and the UI footer report the version embedded at build time and the commit. CI embeds the full commit SHA. Local builds report an `unknown` commit unless you supply `COMMIT` when building the image. To override the version for a local image build, pass `VERSION` to `make image`. A local build can include uncommitted changes that the commit SHA doesn't describe.

The Docker image defaults to Gin's release mode. Set `GIN_MODE=debug` when running the container to enable debug mode; local runs use Gin's default unless `GIN_MODE` is set.
