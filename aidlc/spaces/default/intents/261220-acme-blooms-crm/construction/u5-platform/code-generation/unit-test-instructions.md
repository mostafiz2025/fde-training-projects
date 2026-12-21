# Unit Test Instructions: u5-platform

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- The Testing Contract (test-after, standard strategy, 80% line-coverage floor) and the plan in `code-generation-plan.md`. [scope]

## Command

Run from the repository root:

`make lint` and then `make test`

and, for the stack, `docker compose config` (it must stop with a `Set ... in .env` message when POSTGRES_PASSWORD or JWT_SECRET is missing) and `docker compose up --build` followed by `docker compose ps`.

## What it covers

| Layer | Check | Cases |
|---|---|---|
| Configuration | `docker compose config` without `.env` | stops with the message for a missing required value |
| Stack | `docker compose ps` after `docker compose up --build` | db, api and web healthy; `/health` answers; a demo user can log in |
| Tests and lint | `make lint`, `make test` | exit 0, coverage at or above the floors |
| API description | a script compares the paths of `docs/openapi.yaml` with the SRS endpoint table | every path of the table is present |

## Pass criteria

All commands exit 0, the three services are healthy and the OpenAPI file lists every endpoint of the table. No automated test runs the seed twice or compares the OpenAPI file with the table (known limits).
