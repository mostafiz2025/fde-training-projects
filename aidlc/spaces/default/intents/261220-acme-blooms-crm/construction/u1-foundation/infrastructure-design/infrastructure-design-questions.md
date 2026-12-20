# Infrastructure Design (u1-foundation): Questions

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-design/*.md`, `team-practices.md` (local Docker Compose only, no CI, no cloud). [scope]

## Question 1

Where does u1-foundation run and what does it need?

A. Only locally with Docker Compose: an `api` container built from `backend/Dockerfile` (shared by u1 to u3) and a `db` container (PostgreSQL 16 with a named volume); no cloud account, no load balancer, no CDN. The api reads `DATABASE_URL`, the signing secret, the token lifetime, the port and the seed settings from environment variables.
X. Other (please specify)

[Answer]: A

## Question 2

What pipeline and monitoring apply?

A. No CI workflow and no deploy step (course rule): the pipeline is `make install`, `make lint` and `make test` run by hand before a commit. Monitoring is the Compose health checks (db `pg_isready`, api `/health`) and the api's log lines; no external monitoring service.
X. Other (please specify)

[Answer]: A
