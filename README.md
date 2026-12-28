# CI/CD Demo

At work I use an on-premises GitLab instance and deploy over SSH on a private network. I'd love to walk someone through a pipeline I've worked on, but the actual project is confidential.

So I built a public replica of the workflow with a small service catalog and my own VPS. Here I use GitHub Actions to check the code and publish an image to GitHub Container Registry (GHCR). The [infrastructure repo](https://github.com/nabilfikrisp/cicd-infra) follows that image onto the server.

I also wanted to try something a little different. Could I get a commit onto the server without giving the runner shell access? I'm still figuring out how much of that setup I'd keep.

[Follow a commit through CI](docs/ci.md) · [Check the running build](https://cicd-demo.nabilfikrisp.my.id/api/version) · [Open the live catalog](https://cicd-demo.nabilfikrisp.my.id)

The live catalog is shared. Please use made-up service names and descriptions. Anyone can read them. The app clears the whole catalog every hour.

## Try it locally

With Docker and Compose installed, run this from the repository root.

```bash
docker compose up --build
```

Open <http://localhost:3003> once the app is healthy. Compose starts PostgreSQL 17, runs the migrations and starts the Go server. The local setup includes its own database credentials. You can leave Supabase and GitHub Actions out of this part.

1. Add a service called `billing-api`.
2. In a second terminal, run `docker compose restart app`.
3. Refresh the catalog. The row should still be there. An hour after the app starts, it clears the catalog.

Restarting the app used to wipe the whole catalog. I still find it a pretty useful first test.

## What runs where

```mermaid
flowchart LR
    Push["Push to main"] --> Checks["Lint, build, test and scan"]
    Checks --> Publish["Scan and publish image to GHCR"]
    Publish --> Notify["Ask Arcane to deploy"]
    Notify --> Migrate["VPS runs migrations"]
    Migrate -->|Success| API["Start the API"]
```

I package `/server` and `/migrate` in one release image. Compose runs them separately so the API only gets the database permissions it needs.

The part I got wrong at first was where the green check ends. GitHub finishes once Arcane accepts the webhook. To see if the deploy worked, I check [readiness](https://cicd-demo.nabilfikrisp.my.id/api/ready) and compare the [running commit](https://cicd-demo.nabilfikrisp.my.id/api/version) with the SHA from the workflow.

## Where I'd start

| I want to…                                           | Guide                                                                            |
| ---------------------------------------------------- | -------------------------------------------------------------------------------- |
| Work on Go or React, run checks, or bump the version | [Local development](docs/development.md)                                         |
| Try the endpoints and see what they return           | [HTTP API](docs/api.md)                                                          |
| Add a migration or understand the database roles     | [Database notes](docs/database.md)                                               |
| Follow a commit through GitHub Actions               | [CI and publishing](docs/ci.md)                                                  |
| Deploy, investigate a 502 or roll back an image      | [Infrastructure repo](https://github.com/nabilfikrisp/cicd-infra#vps-deployment) |

## Supabase setup

For a first deployment, [create the schema and set both passwords](docs/database.md#supabase-setup) before configuring the VPS. I expected a password prompt in the SQL Editor. The script creates the logins and leaves the passwords for a separate step.
