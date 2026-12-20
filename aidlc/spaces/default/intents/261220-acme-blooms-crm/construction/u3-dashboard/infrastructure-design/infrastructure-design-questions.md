# Infrastructure Design (u3-dashboard): Questions

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-design/*.md`, `team-practices.md` (local Docker Compose only, no CI, no cloud). [scope]

## Question 1

Where does u3-dashboard run and what does it need?

A. It adds no container, no table and no migration of its own: the dashboard module runs inside the same `api` container and image as u1 and u2 and only reads the Lead, LeadHistory and LeadChange tables of the same PostgreSQL 16 database. No new environment variable.
X. Other (please specify)

[Answer]: A

## Question 2

What pipeline and monitoring apply?

A. The same as u1 and u2: no CI workflow and no deploy step; `make install`, `make lint` and `make test` run by hand before a commit. Monitoring is the Compose health checks (db `pg_isready`, api `/health`, which asks the database) and the api log lines; the dashboard adds no monitoring service.
X. Other (please specify)

[Answer]: A
