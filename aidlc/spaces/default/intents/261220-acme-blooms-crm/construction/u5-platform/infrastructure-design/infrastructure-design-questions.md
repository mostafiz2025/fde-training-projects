# Infrastructure Design (u5-platform): Questions

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-design/*.md`, `team-practices.md` (local Docker Compose only, no CI, no cloud). [scope]

## Question 1

Where does u5-platform run and what does it own?

A. It owns the files that tie the stack together and runs on the developer's machine only: `docker-compose.yml` (db PostgreSQL 16 alpine with the named volume `db-data` and port 5432 published for local tools, api on API_PORT, web on WEB_PORT), the two Dockerfiles, `.env.example`, the Makefile and `prisma/seed.ts`. One environment: local. No cloud account, no registry, no CI service, no secret store.
X. Other (please specify)

[Answer]: A

## Question 2

What pipeline and monitoring apply?

A. There is no CI workflow and no deploy step (course rule). By hand: `make install`, `make lint`, `make test` before a commit and `docker compose up --build` to see the three services healthy. Monitoring is `docker compose ps` for health and `make logs` for output; recovery is by hand because no restart policy is set; a fresh-clone run of the install, test and lint commands is done in Build and Test.
X. Other (please specify)

[Answer]: A
