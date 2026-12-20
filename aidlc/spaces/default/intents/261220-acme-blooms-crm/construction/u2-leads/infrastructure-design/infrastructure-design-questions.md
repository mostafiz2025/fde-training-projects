# Infrastructure Design (u2-leads): Questions

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-design/*.md`, `team-practices.md` (local Docker Compose only, no CI, no cloud). [scope]

## Question 1

Where does u2-leads run and what does it need?

A. It adds no container of its own: the lead and history modules run inside the same `api` container and image as u1, and use the same PostgreSQL 16 database with its named volume. It needs the u2 migration (Lead, LeadHistory, LeadChange tables with the unique phone index and three other indexes) applied on api start. No new environment variable.
X. Other (please specify)

[Answer]: A

## Question 2

What pipeline and monitoring apply?

A. The same as u1: no CI workflow and no deploy step; `make install`, `make lint` and `make test` run by hand before a commit. Monitoring is the Compose health checks (db `pg_isready`, api `/health`) and the api log lines; the lead module adds no monitoring service.
X. Other (please specify)

[Answer]: A
