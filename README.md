# CI/CD Demo

A small service catalog for learning CI/CD and deployments. Go serves both the browser UI and the Gin API on the same origin. The catalog stores demo records in memory and clears them on restart. Deployment infrastructure lives in the separate [cicd-infra repository](https://github.com/nabilfikrisp/cicd-infra).

## CI/CD

The [CI workflow](.github/workflows/ci.yml) calls separate workflows for change detection, frontend lint, backend lint, and backend tests. Pull requests to `main` lint the changed components. Changes to workflow files or shared container files run both linters in parallel. Pushes to `main` run both linters and build the frontend. The Go race tests run after backend lint passes. These checks use read-only permissions and have no deployment credentials.

The `main` ruleset requires the `lint` and `test` checks. The `lint` check summarizes change detection and both lint jobs. The `test` check summarizes the backend tests on `main` and is skipped on pull requests. The ruleset also requires pull requests, blocks deletion and force pushes, and has no bypass actors or required approvals. Pull request creation is restricted to collaborators. Actions use version tags, which can move.

After both lint jobs and the backend tests pass on `main`, CI calls the [publish workflow](.github/workflows/publish.yml). It builds one image, pushes it to GHCR with both the full commit SHA and `main` tags, joins Tailscale using GitHub OIDC, and sends Arcane a redeploy request. The job succeeds when Arcane returns HTTP 202; Arcane reports deployment failures separately. A redeploy has been confirmed successful, and the public `/health` and `/version` endpoints work through Cloudflare Tunnel. HTTP 202 alone does not confirm deployment completed.

The publish and notification steps share a concurrency lock. A run checks that its commit is still the `main` branch head before pushing the moving tag, so stale queued or rerun workflows fail rather than replace it. GitHub may replace pending runs, and the lock ends when Arcane accepts the request; a later publication may therefore change the image Arcane pulls. Only this workflow's publish job participates in the lock.

The working setup uses repository secrets `TS_OIDC_CLIENT_ID`, `TS_OIDC_AUDIENCE`, and `ARCANE_WEBHOOK_URL`. The Tailscale identity trusts this repository's `main` branch and has Auth Keys write access for `tag:runner`; the tailnet policy allows that tag to reach Arcane on TCP 443. The dashboard and webhook are private. Only the publish job has package write and OIDC permissions.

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

To roll back, change the image in the VPS Compose project to `ghcr.io/nabilfikrisp/cicd-demo:<full-commit-sha>` for a known good release, then redeploy it through Arcane. Restore `:main` when ready to resume following new builds; a later automated deployment can otherwise replace the rollback. This rollback procedure has not yet been tested.

## What's next

Test rollback and deliberately failed publication and notification in a live workflow. The failure paths have been checked locally with mocked commands. Dependency, image, and secret scanning will come later, so images aren't automatically checked for known vulnerabilities yet.

## Run and test

Requires Go 1.27.3 or later and Make. Linting also requires golangci-lint v2.

```bash
make run       # Listens on port 3003; set PORT to change it
make test      # Runs tests with the race detector
make lint
```

To serve the UI locally, run `npm ci` and `npm run build` in `frontend/`. Run Go from the repository root and open `http://localhost:3003/`. Go serves `frontend/dist` by default. Set `FRONTEND_DIR` to load a build from a different directory. The API, Go build, and Go tests also work before the UI is built.

For frontend development, use Node.js 20.19+ on the 20.x line, 22.13+ on the 22.x line, or 24+. Run `npm ci` and `npm run dev` from `frontend/` with Go running on port 3003. Vite proxies `/api` requests to Go. Run `npm run format` to format the frontend, `npm run format:check` to check formatting, `npm run lint` to lint, and `npm run build` to type-check and build it.

Or run with Docker Compose:

```bash
docker compose up --build
```

Docker builds the UI with Node 22 and copies the output into the runtime image. Compose checks the API's `/health` endpoint and reports the container's health status.

Try the API:

```bash
curl -X POST http://localhost:3003/api/services \
  -H 'Content-Type: application/json' \
  -d '{"name":"billing-api","description":"Handles invoices"}'
curl http://localhost:3003/api/services
curl http://localhost:3003/api/health
curl http://localhost:3003/api/version
```

Names are required, unique among catalog records, case-sensitive, and limited to 200 characters. Descriptions are optional and limited to 1,000 characters. Records remain visible and reserve their names until the in-process worker clears the entire catalog during its next hourly sweep. A record can therefore remain for nearly one hour after creation. The worker owns scheduling and stops with the application; the catalog use case delegates clearing to the repository, which clears atomically.

Each visitor IP can make 60 requests per fixed one-minute window across all `/api` endpoints. `GET /api/health`, `GET /api/version`, and their `/health` and `/version` compatibility aliases are exempt. HTML, JavaScript, CSS, and other static assets are also exempt. GET and POST requests share the same API budget; every admitted request consumes one slot, including invalid or failed writes. Excess requests receive HTTP 429 with a JSON `error` and a `Retry-After` header in whole seconds, rounded up. Limiter keys are swept independently every minute.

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
docker run --rm -p 3003:3003 cicd-demo
```

`/api/version`, `/version`, and the UI footer report the version embedded at build time and the commit. CI embeds the full commit SHA. Local builds report an `unknown` commit unless you supply `COMMIT` when building the image. To override the version for a local image build, pass `VERSION` to `make image`. A local build can include uncommitted changes that the commit SHA doesn't describe.

The Docker image defaults to Gin's release mode. Set `GIN_MODE=debug` when running the container to enable debug mode; local runs use Gin's default unless `GIN_MODE` is set.
