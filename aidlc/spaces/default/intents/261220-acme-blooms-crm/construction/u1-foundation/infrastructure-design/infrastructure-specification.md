# Infrastructure Specification: u1-foundation

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-design/*.md` (security, reliability, observability, logical components), `team-practices.md`; answers Q1 and Q2 (both A). [Q1]
- `functional-spec.md` (workflows W1 to W3: login, request check, user list) needs only the api and the database named below. [scope]

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Compute model | Containers started by Docker Compose | Local only, team practice |
| Networking | Compose network; the api port and the web port are published to the host | Browser reaches the api and the web |
| Storage | Named volume for PostgreSQL data | Data survives a restart |
| Environments | One: local | No cloud, no staging |
| Infrastructure as code | `docker-compose.yml` and `backend/Dockerfile` | Reproducible start |
| Sizing | One api container, one database container, no limits set | 10 users and 1000 leads |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| PostgreSQL 16 | database | One instance, named volume, `pg_isready` health check | Holds users, leads and history |
| api container | compute | Built from `backend/Dockerfile`, waits for a healthy database, migrates, optionally seeds | Shared by u1 to u3 |

No cache, queue, search, CDN, DNS or load balancer is used.

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| PostgreSQL database | u1-foundation | u2-leads, u3-dashboard | Only the api reaches it, through one connection setting |
| api container image | u1-foundation | u2-leads, u3-dashboard | One image, one process |

Environment variables the api reads: `DATABASE_URL`, the signing secret, the token lifetime (8h), the port and the seed settings. Only `.env.example` with fake values is committed.

## Assumptions & Open Questions

- Open questions: None.
