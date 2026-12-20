# Infrastructure Specification: u3-dashboard

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-design/*.md` (security, reliability, observability, logical components), `team-practices.md`; answers Q1 and Q2 (both A). [Q1]
- `functional-spec.md` (workflows W1 and W2: stats and recent activity) needs only the api and the database named below. [scope]

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Compute model | The same api container as u1 and u2; no container of its own | Part of the api image, per unit-of-work.md |
| Networking | The u1 Compose network and published ports; no new port | Nothing new to reach |
| Storage | The u1 named volume; this Unit stores nothing and adds no table or migration | It only reads |
| Environments | One: local | No cloud, no staging |
| Infrastructure as code | `docker-compose.yml` and `backend/Dockerfile` owned by u1 and u5 | Reproducible start |
| Sizing | One api container, one database container | About 10 users and 1000 leads |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| PostgreSQL 16 | database | The u1 instance; the Lead, LeadHistory and LeadChange tables (migrations `20261220000000_init` and `20261220010000_lead_edits`) are read by one grouped query and two ordered queries | No new index |
| api container | compute | The u1 image, which also runs the dashboard module | No new environment variable |

No cache, queue, search service, CDN, DNS or load balancer is used.

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| PostgreSQL database | u1-foundation | u2-leads, u3-dashboard | The api reaches it through one connection setting; this Unit uses read queries only |
| api container image | u1-foundation | u2-leads, u3-dashboard | One image, one process |

Data: nothing is written by this Unit. The Lead, LeadHistory and LeadChange tables live in the u1 volume `db-data`; `docker compose down -v` deletes them and the seed reloads demo leads. Compose sets no restart policy.

## Assumptions & Open Questions

- Open questions: None.
