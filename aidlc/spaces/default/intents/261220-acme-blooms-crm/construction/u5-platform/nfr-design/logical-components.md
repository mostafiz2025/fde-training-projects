# Logical Components: u5-platform

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (performance, security, reliability, scalability, observability and tech-stack decisions); answers Q1 and Q2 (both A). [Q1]

| Component | Role | Failure domain |
|---|---|---|
| docker-compose.yml | Ties db, api and web together with health checks and start order | The Docker host |
| Backend and frontend Dockerfiles | Build the two images | The build |
| Makefile | install, env, lint, test, build, up, down, logs, db, migrate, seed; make migrate and make seed call npm directly and need DATABASE_URL in the shell because the Makefile does not read .env (the README says so) | The developer machine |
| prisma/seed.ts | Idempotent demo users and leads | The database |
| .env.example | The list of settings with fake values | None |
| docs/openapi.yaml | The REST description kept by hand | None |
| README.md and SUBMISSION.md | Setup, start, stop and the honest account of the work | None |

This Unit has no runtime component of its own; the api, web and database belong to the other units.

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to both. [assumption]
- Open questions: None.
