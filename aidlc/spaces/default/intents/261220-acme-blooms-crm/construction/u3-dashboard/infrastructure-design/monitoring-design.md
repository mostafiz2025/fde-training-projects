# Monitoring Design: u3-dashboard

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-design/*.md` (security, reliability, observability, logical components), `team-practices.md`; answers Q1 and Q2 (both A). [Q1]

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| Api health | `GET /health` through the Compose health check; it asks the database | 200 | Shows the api and database work |
| Stats and activity latency | A timed request to each route | p95 at most 1 second | NFR-U3.1 |
| Unexpected errors | api log lines with a stack | read by a person | Finds failed reads |

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| Api unhealthy | Compose reports the api unhealthy | High | The person running the stack, by `docker compose ps`; Compose sets no restart policy, so recovery is manual |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| Stats and activity p95 latency | At most 1 second | 20 timed requests each, timed with curl against the local stack (a small sample, accepted for a shop-sized system) |

## Logs & Tracing

Logs are the container output (`docker compose logs api`). HTTP rule errors are answered but not logged; any other error logs its stack. No aggregation service, tracing or dashboard is used.

## Assumptions & Open Questions

- Open questions: None.
