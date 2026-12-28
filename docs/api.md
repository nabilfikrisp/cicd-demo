# The HTTP API

[Back to the demo](../README.md) · [Run locally](development.md) · [Database](database.md)

When a deployment looks suspicious, I start with three GET requests. I used to be happy with a 200 from the health check. It turns out a process can answer that request just fine without being able to read a single service.

## Check a deployment

```bash
curl -fsS http://localhost:3003/api/health
curl -fsS http://localhost:3003/api/ready
curl -fsS http://localhost:3003/api/version
```

| Endpoint           | What I'm checking                                 | Expected result                                                                      |
| ------------------ | ------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `GET /api/health`  | Can Go answer?                                    | `200` with `{"status":"ok"}`                                                         |
| `GET /api/ready`   | Can the API reach PostgreSQL and use the catalog? | `200` with `status: ready` and the commit, or `503` with `status: unavailable`       |
| `GET /api/version` | Did I get the build I meant to deploy?            | `200` with `version` and `commit`. Local builds can report `unknown` for the commit. |

[Readiness](../internal/modules/service/repository/postgres/service.go) checks schema access, table permissions and access to `is_featured`. It has a two-second timeout and never inserts a test record. For the actual read path, try listing services too.

## Add a service locally

```bash
curl -i http://localhost:3003/api/services \
  -H 'Content-Type: application/json' \
  -d '{"name":"billing-api","description":"Handles invoices"}'
```

The first request returns `201 Created`. Here's an example response from a build with migration 2.

```json
{
  "id": "1e2d9355-43a3-4d9a-a104-60851bfdf819",
  "name": "billing-api",
  "description": "Handles invoices",
  "is_featured": false
}
```

The server generates the UUID. PostgreSQL supplies the default for `is_featured`. Sending `is_featured: true` in a request has no effect. [Try changing it in a local database](database.md#try-a-migration-locally) to see how the API reads it back.

Names are required, case-sensitive and unique. The name limit is 200 characters. The optional description allows 1,000. The service trims whitespace on both and rejects null characters.

## List services

```bash
curl -i http://localhost:3003/api/services
```

`GET /api/services` returns `200` and an array of service objects ordered by name. An empty database returns `[]`. There are no update or delete endpoints, but the API [clears the catalog every hour](database.md). Keep personal or sensitive data out of the public demo.

## When a request fails

| Status | What to check                                                           |
| ------ | ----------------------------------------------------------------------- |
| `400`  | JSON syntax, a missing name or invalid field values                     |
| `404`  | The API routes use the `/api` prefix, including health and version      |
| `409`  | The name already exists. Running the example twice should produce this. |
| `413`  | The POST body exceeds 16 KiB                                            |
| `429`  | Wait for the number of seconds in `Retry-After`                         |
| `500`  | Check readiness, application logs and the last migration                |

Each client IP gets 60 catalog requests per fixed one-minute window. GET and POST share the limit. Invalid requests that reach the handlers count too. The counter lives in the Go process and expired entries are swept every minute. Static files and the three deployment checks are exempt.

The [router](../internal/httpserver/router.go) and [HTTP tests](../internal/httpserver/router_test.go) are where I check the exact behavior.
