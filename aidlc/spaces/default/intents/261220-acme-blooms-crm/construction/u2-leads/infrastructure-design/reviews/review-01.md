## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-20
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u2-leads/infrastructure-design/infrastructure-specification.md > Infrastructure Services (PostgreSQL 16 row) and Deployment > Storage | The spec says "the u2 migration creates the lead tables with the unique phone index and three other indexes". In the repo no u2 migration exists. `backend/prisma/migrations/20261220000000_init` (u1) already creates Lead, LeadHistory, the unique `Lead_phone_key` and the three other Lead indexes. `20261220010000_lead_edits` creates LeadChange and adds `Lead.statusChangedAt`. The LeadHistory and LeadChange `(leadId, changedAt)` indexes are not mentioned. NFR-U2.2 and NFR2.5 are marked OK against a migration that does not match. | Replace "the u2 migration" with the two real migrations by name. Say which creates each table, the unique phone index, the Lead indexes, the history indexes and `statusChangedAt`. Fix the same wording in traceability.json (NFR-U2.2, NFR2.5). | New |
| R-02 | Major | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u2-leads/infrastructure-design/monitoring-design.md > Metrics & KPIs (Api health row) | The table says `GET /health` "shows the api and database work". `backend/src/health.controller.ts` returns `{status:'ok'}` with no database call. After startup, a database outage leaves the Compose health check green and the "Api unhealthy" alert never fires. The api never starts without the database, because `prisma migrate deploy` runs first, but a later failure is invisible. | Reword the claim to "the api process is up". Or add a cheap database ping (for example `SELECT 1`) to the health endpoint as a u1 or u2 task. Update the alert row to match. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u2-leads/infrastructure-design/monitoring-design.md > SLIs / SLOs | The SLO is "p95 at most 1 second over 20 timed requests each". Nothing says who runs the requests or with what (script, `make` target or curl). With 20 samples, p95 is just the second-slowest request. `make test` runs no timing. | Name the measurement command, or record it as a manual check done at Code Generation or Build and Test. Note that 20 samples is a smoke check. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u2-leads/infrastructure-design/infrastructure-specification.md > Deployment > Networking | "No new port" is true, but `docker-compose.yml` publishes db `5432:5432` to the host with a password-only login. The spec does not mention that the lead data is reachable from the host. It is acceptable for a local course setup. | Record the published db port as an accepted local-only exposure. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u2-leads/infrastructure-design/cicd-pipeline.md > Test gate and Rollback | The 80% floor is real: `backend/package.json` has a `coverageThreshold` and `frontend/vitest.config.mts` sets lines 80. Rollback is correct for `docker compose down -v`. The doc does not say that the Dockerfile `CMD` also runs `ts-node prisma/seed.ts` when `SEED_ON_START=true` (the default in `.env.example`). Seed demo leads can therefore reappear on every restart against real data. | Add one line on the `SEED_ON_START` behaviour and the seed's idempotency. Say it should be false for non-demo data. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| NFR coverage check (nfr-design/traceability.json against infrastructure-design/traceability.json) | All 13 IDs covered: NFR-U2.1 to U2.5, NFR2.2, 2.4, 2.5, 3.2, 4.7, 5.2, 6.2 and 10.1 | The IDs resolve and none are missing. The "OK" targets for NFR-U2.2 and NFR2.5 are inaccurate (see the first finding). |
| Real-file check: Dockerfile | `CMD` runs `npx prisma migrate deploy` before `node dist/main.js` | Matches the claim that the api applies migrations before it listens. |
| Real-file check: schema.prisma and migrations | Lead, LeadHistory and LeadChange exist; unique phone index exists in `init`; LeadChange is in `lead_edits` | Tables and indexes exist, but in two migrations that are not named in the design. |
| Real-file check: docker-compose.yml, Makefile, .env.example | The api health check, the `db-data` volume, `make install\|lint\|test` and `.env.example` match the design. No new env var is needed | Consistent. |

### Summary

The design is implementable and covers every NFR id of the nfr-design. Two claims disagree with the repo: the "u2 migration" does not exist (the tables and the unique phone index are in u1's `init` and in `lead_edits`), and `/health` does not check the database. Both are cheap wording or small fixes, so the verdict is READY with two Major findings.
