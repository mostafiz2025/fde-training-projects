# NFR Design (u5-platform): Questions

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (NFR-U5.1 to NFR8.1). [scope]

## Question 1

Which design realizes start-up order, configuration and secrets?

A. One `docker-compose.yml` ties three services together: `db` (PostgreSQL 16 with a `pg_isready` check), `api` (waits for a healthy db, then its start command applies the migrations, loads the demo data when SEED_ON_START is true and starts the server; health check on `/health`) and `web` (waits for a healthy api; health check on `/login`). Settings come from `.env`, created from `.env.example` by `make env`; `POSTGRES_PASSWORD` and `JWT_SECRET` use the `:?` form so Compose stops with a message when they are missing. The seed upserts every row by its key, so it can run twice.
X. Other (please specify)

[Answer]: A

## Question 2

Which design realizes the developer commands and the documents?

A. One `Makefile` gives `install`, `env`, `lint`, `lint-fix`, `test`, `build`, `up`, `down`, `logs`, `db`, `migrate` and `seed`, each a thin call to npm or Docker Compose; `make test` runs both packages with their coverage floors; the OpenAPI file, the README and `SUBMISSION.md` are plain files kept by hand and checked by reading them against the endpoint table (no generator, no automated comparison, a known limit); the README gains the stop and log commands and a local-use warning, and `SUBMISSION.md` is rewritten to state what AI-DLC really ran.
X. Other (please specify)

[Answer]: A
