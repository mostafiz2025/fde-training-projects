# Infrastructure Specification: u2-leads

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-design/*.md` (security, reliability, observability, logical components), `team-practices.md`; answers Q1 and Q2 (both A). [Q1]
- `functional-spec.md` (workflows W1 to W5: create, find, edit, move, history) needs only the api and the database named below. [scope]

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Compute model | The same api container as u1; no container of its own | Part of the api image, per unit-of-work.md |
| Networking | The u1 Compose network and published ports; no new port | Nothing new to reach |
| Storage | The u1 named volume for PostgreSQL data; the Lead, LeadHistory and LeadChange tables live in it | Data survives a restart |
| Environments | One: local | No cloud, no staging |
| Infrastructure as code | `docker-compose.yml` and `backend/Dockerfile` owned by u1 and u5 | Reproducible start |
| Sizing | One api container, one database container | About 10 users and 1000 leads |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| PostgreSQL 16 | database | The u1 instance. Migration `20261220000000_init` creates the Lead and LeadHistory tables, the unique phone index and the three other indexes; migration `20261220010000_lead_edits` adds the LeadChange table and the statusChangedAt column. There is no separate u2 migration | Applied on api start |
| api container | compute | The u1 image, which also runs the lead and history modules | No new environment variable |

No cache, queue, search service, CDN, DNS or load balancer is used.

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| PostgreSQL database | u1-foundation | u2-leads, u3-dashboard | The api reaches it through one connection setting; the database port 5432 is also published to the host for local inspection |
| api container image | u1-foundation | u2-leads, u3-dashboard | One image, one process |

Data: lead rows live in the u1 volume `db-data`; `docker compose down -v` deletes them and no backup is made (the seed reloads demo leads). The Dockerfile runs `prisma migrate deploy` before the api starts. A migration that is not applied stops the lead routes from working, so the api applies migrations before it listens.

## Assumptions & Open Questions

- Open questions: None.
