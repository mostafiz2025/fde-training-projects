# Infrastructure Specification: u5-platform

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-design/*.md` (security, performance, reliability, scalability, observability, logical components), `team-practices.md`; answers Q1 and Q2 (both A). [Q1]

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Compute model | Three Docker Compose services on the developer machine: db, api, web | The course rule is local Docker Compose only |
| Networking | The Compose network; api published on API_PORT (default 3001), web on WEB_PORT (default 3000), db on 5432 for local tools | The browser reaches api and web from the host; the db port is for local use only |
| Storage | The named volume db-data for PostgreSQL; docker compose down -v deletes it and the seed reloads the demo data | Data survives a restart |
| Environments | One: local | No cloud, no staging |
| Infrastructure as code | docker-compose.yml, backend/Dockerfile, frontend/Dockerfile, backend/.dockerignore and frontend/.dockerignore (they keep host node_modules and .env out of the images), Makefile | Reproducible start |
| Sizing | One container for each service | About 10 users |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| db | PostgreSQL 16 alpine | POSTGRES_USER, POSTGRES_PASSWORD (required) and POSTGRES_DB; health check pg_isready, 10 tries 5 seconds apart | Port 5432 is published on all host interfaces with the password from .env, an accepted local-only risk; it should not be used on a shared network |
| api | NestJS image | DATABASE_URL built from the db values, JWT_SECRET (required), SEED_ON_START, SEED_PASSWORD, PORT 3001; start command migrates, seeds when asked, starts; health check /health, 20 second start period then 20 tries | Waits for a healthy db |
| web | Next.js image | NEXT_PUBLIC_API_URL as a build argument; health check /login | Waits for a healthy api |

No cache, queue, search service, CDN, DNS, load balancer, registry or secret store is used.

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| docker-compose.yml and the Dockerfiles | u5-platform | u1-foundation, u4-web | One file ties the services together |
| .env and .env.example | u5-platform | u1-foundation, u4-web | The values are read by Compose; only the example is committed |
| PostgreSQL database and db-data volume | u1-foundation | u2-leads, u3-dashboard | The api reaches it through DATABASE_URL |

## Assumptions & Open Questions

- Open questions: None.
