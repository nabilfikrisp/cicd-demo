# Following a commit through CI

[Back to the demo](../README.md) · [Workflow](../.github/workflows/ci.yml) · [Publish job](../.github/workflows/publish.yml)

My first question when I open a run now is which event started it. A pull request and a push to `main` can both have green checks and cover quite different things.

```mermaid
flowchart TD
    PR["PR into main"] --> Paths["Detect changed paths"] --> Lint["Lint affected components"]
    PR --> PRScans["Scan secrets, Go code and npm packages"]
    Push["Push to main"] --> FE["Format check, lint and build frontend"]
    Push --> BE["Lint Go"] --> Tests["Go race tests"]
    Push --> Scans["Scan secrets, Go code and npm packages"]
    FE --> Build["Build release image"]
    Scans --> Build
    Tests --> Build
    Build --> Trivy["Scan image with Trivy"] --> Publish["Publish image"]
    Publish --> Hook["Notify Arcane over Tailscale"]
```

## Before merging

On a PR, `frontend/` changes run [frontend checks](../.github/workflows/lint-frontend.yml). Changes in `cmd/`, `internal/`, the Go modules, Makefile or lint config run [backend lint](../.github/workflows/lint-backend.yml). Workflow, Dockerfile, `.dockerignore` and Compose changes run both. A docs-only PR can skip both linters.

Every PR also runs [Gitleaks](../.github/workflows/scan-secrets.yml) over the full Git history, whatever changed. A secret deleted in a later commit still fails the check, and the log redacts its value. By then the commit is already on GitHub, so I'd revoke the credential first and clean up the history afterwards.

Two more scans run on every PR. [govulncheck](../.github/workflows/scan-backend.yml) fails when the Go code can reach a known vulnerability. [npm audit](../.github/workflows/scan-frontend.yml) fails on high and critical findings. New advisories come out all the time, so either can turn red on a PR that didn't touch a dependency.

The `lint` job summarizes change detection and lint results. The `test` summary runs on pushes, and `security` summarizes the three scans on both events. I configured the main ruleset to require a PR and the `lint` and `test` checks, with no required approvals or bypass actors, and blocked force pushes and deletion. I restricted PR creation to collaborators. Those are repository settings, so a fork needs its own rules.

## After merging

Every push to `main` runs both linters, the frontend build, the three security scans and [Go race tests](../.github/workflows/test-backend.yml). That includes a docs-only merge. The checks use read-only repository access. The tests use an in-memory repository, so I still test SQL locally.

Once those pass, the publish job does three things.

1. Build the [release image](../Dockerfile) with the full commit SHA embedded and scan it with Trivy. A high or critical vulnerability with a fix available stops the job here, before anything reaches GHCR. Otherwise push `ghcr.io/nabilfikrisp/cicd-demo:<full-sha>` with `GITHUB_TOKEN`.
2. Check that the SHA still matches the head of `main` before pushing `:main`. An outdated run stops here even if its SHA tag already exists.
3. Join Tailscale with OIDC, ping the gateway and POST to the private project webhook. The job expects HTTP `202`.

Only publishing gets `packages: write` and `id-token: write`. Its three GitHub secrets are `TS_OIDC_CLIENT_ID`, `TS_OIDC_AUDIENCE` and `ARCANE_WEBHOOK_URL`. [Set up the identity and webhook](https://github.com/nabilfikrisp/cicd-infra/blob/main/docs/security.md#connect-github-actions) in the infrastructure guide. Database passwords stay on the VPS.

## What I still check by hand

A green publish job tells me Arcane accepted the request. I check the migration logs, [readiness and commit](api.md#check-a-deployment) before calling the deployment done.

The `production-main` concurrency group covers publishing and notification. It releases the lock as soon as the job finishes. Another run can move `:main` while Arcane is still deploying. GitHub may replace pending runs too. I'd be careful about assuming that every intermediate commit reached the server.

If I just corrected a VPS environment file, I can redeploy in Arcane. Rerunning publish on the latest main commit also triggers the webhook, but rebuilds and pushes the image again.
