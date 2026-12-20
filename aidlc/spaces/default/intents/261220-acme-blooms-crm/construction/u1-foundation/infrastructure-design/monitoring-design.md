# Monitoring Design: u1-foundation

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-design/*.md` (security, reliability, observability, logical components), `team-practices.md`; answers Q1 and Q2 (both A). [Q1]

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| Api health | `GET /health` through the Compose health check | 200 | Shows the api and database work |
| Database health | `pg_isready` | ready | The api waits for it |
| Failed requests | api log lines with status code | read by a person | Finds wrong logins and errors |

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| Api unhealthy | Compose reports the api unhealthy | High | The person running the stack, by `docker compose ps` |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| Login and user list p95 latency | At most 1 second | 20 timed requests |

## Logs & Tracing

Logs are the container output (`docker compose logs api`). No aggregation service, tracing or dashboard is used at this scale.

## Assumptions & Open Questions

- Open questions: None.
