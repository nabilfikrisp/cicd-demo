# What happens to the data?

[Back to the demo](../README.md) · [HTTP API](api.md) · [VPS deployment](https://github.com/nabilfikrisp/cicd-infra#vps-deployment)

The first catalog kept everything in memory. An app restart gave me a clean slate, which was convenient right up until I wanted to test a deployment without losing the records I'd just added.

Now the data lives in PostgreSQL. Locally that's a Compose volume. On the VPS I use Supabase. The same [Goose migrations](../internal/database/migrations) run in both places.

The live catalog is open to everyone, so I didn't want test entries piling up forever. The API deletes **every row** in `catalog.services` once an hour, counting from when the process started. That includes featured services. Restarting the app keeps the rows and starts the hour again. If a delete fails, the API logs it and tries again an hour later. Don't point `DATABASE_URL` at data you want to keep.

## Who gets which login?

```mermaid
flowchart LR
    Admin["Operator · postgres"] -->|Bootstrap once| Schema["catalog schema and roles"]
    Job["/migrate · catalog_migrator"] -->|Create and alter| Data["catalog.services"]
    Job -->|Track versions| History["catalog.goose_db_version"]
    API["/server · catalog_app"] -->|SELECT, INSERT and DELETE| Data
```

| Role               | Where I use it                                         | What it needs                                                          |
| ------------------ | ------------------------------------------------------ | ---------------------------------------------------------------------- |
| `postgres`         | Supabase SQL Editor and an admin session on my machine | Create the roles and schema, set passwords                             |
| `catalog_migrator` | One-shot migration container                           | Schema usage and create privileges, ownership of the tables it creates |
| `catalog_app`      | Running API                                            | Schema usage, select, insert and delete on `catalog.services`          |

I went back and forth on running migrations at API startup. The order would look almost identical. What convinced me was being able to restart the API without handing it a login that can drop its tables.

## Supabase setup

Do this once per database. For local Compose, [the init script](../internal/database/local-init.sql) handles it on a fresh volume.

1. In the Supabase SQL Editor, run [bootstrap.sql](../internal/database/bootstrap.sql) as `postgres`. This creates the `catalog` schema and missing roles. Running it again preserves existing passwords.
2. In **Connect → Session pooler**, copy the hostname and project reference. Use port `5432`. Goose uses a session advisory lock, so I avoid the transaction pooler on `6543`.
3. Download the database CA certificate in PEM format from Database Settings. Save it as `postgres-ca.crt`. I use `verify-full` to check the certificate chain and hostname. [Supabase's psql guide](https://supabase.com/docs/guides/database/psql) shows where to find both.
4. From the directory containing the certificate, replace `POOLER_HOST` and `PROJECT_REF` and connect with the database admin password.

```bash
psql -W 'host=POOLER_HOST port=5432 dbname=postgres user=postgres.PROJECT_REF sslmode=verify-full sslrootcert=postgres-ca.crt'
```

If you only have Docker installed, this opens the same session.

```bash
docker run --rm -it -v "$PWD/postgres-ca.crt:/ca.crt:ro" postgres:17-alpine \
  psql -W 'host=POOLER_HOST port=5432 dbname=postgres user=postgres.PROJECT_REF sslmode=verify-full sslrootcert=/ca.crt'
```

**The SQL Editor never asked me for a password.** That was the bit I missed. A new `LOGIN` role still needs one. At the `psql` prompt, run each line separately and choose two different passwords.

```text
\password catalog_migrator
\password catalog_app
\q
```

[The password prompt](https://www.postgresql.org/docs/current/app-psql.html) keeps plaintext passwords out of SQL history. Use the raw password at the prompt. Percent-encode it once when putting it in a connection URL.

The VPS needs the two role credentials and the CA file. Keep the admin password on your machine. Continue with the [Arcane project setup](https://github.com/nabilfikrisp/cicd-infra/blob/main/docs/deployment.md#prepare-the-project).

## Try a migration locally

Start with [the local stack](development.md) and add `billing-api` if it's missing. This is the small experiment I use to see if the new field actually makes the round trip.

```bash
docker compose exec db psql -U catalog -d catalog \
  -c "UPDATE catalog.services SET is_featured = true WHERE name = 'billing-api';"
curl -fsS http://localhost:3003/api/services
```

Expect `UPDATE 1` and `"is_featured":true` on that service. `UPDATE 0` means the name didn't match a row. This uses the local database owner. The app login has no update grant.

| Migration                                                               | Up                                                | What a manual down loses             |
| ----------------------------------------------------------------------- | ------------------------------------------------- | ------------------------------------ |
| [1](../internal/database/migrations/00001_create_services.sql)          | Creates `catalog.services` and grants app access  | The entire table and every service   |
| [2](../internal/database/migrations/00002_add_services_is_featured.sql) | Adds `is_featured boolean NOT NULL DEFAULT false` | The column and all its stored values |
| [3](../internal/database/migrations/00003_allow_catalog_clear.sql)      | Lets the app delete rows from `catalog.services`  | No data. The current API needs it    |

## The next schema change

1. Add a numbered SQL file with `-- +goose Up` and `-- +goose Down`. Keep applied files intact. Include grants for any new tables the app needs.
2. Rebuild the migrator. SQL is embedded in [the binary](../internal/database/migrations/migrations.go), so editing a file alone won't change an existing image.
3. On a disposable local database, try the previous API against the upgraded schema. Check list and create, then retry `up` and check that existing rows are intact.
4. Rebuild the app and check [readiness and the service list](api.md#check-a-deployment).

```bash
docker compose build migrate
docker compose run --rm migrate up
docker compose up -d --build --wait
```

Goose records versions in `catalog.goose_db_version`. With a local `MIGRATION_DATABASE_URL` set, `go run ./cmd/migrate up` applies pending files and `go run ./cmd/migrate down` reverses one migration. The Compose equivalent for one step back is `docker compose run --rm migrate down`.

> [!WARNING]
> Check the latest applied version before running `down`. Repeating it can drop the entire catalog. Deployments only run `up`.

I tested the old API with migration 2 locally. Its explicit column lists and the default let it keep reading and inserting rows. The reverse direction matters too. The new API requires that column and reports `503` until migrations 2 and 3 have run. For a rename I'd keep the old column until the rollback version no longer uses it.
