# Monitoring Design: u2-leads

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-design/*.md` (security, reliability, observability, logical components), `team-practices.md`; answers Q1 and Q2 (both A). [Q1]

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| Api health | `GET /health` through the Compose health check; it runs one trivial database query and answers 503 when the database does not answer | 200 | Shows the api and database work |
| Lead list latency | A timed request to the lead list | p95 at most 1 second | NFR-U2.1 |
| Unexpected errors | api log lines with a stack | read by a person | Finds failed writes |

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| Api unhealthy | Compose reports the api unhealthy | High | The person running the stack, by `docker compose ps` |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| Lead list, search, create, edit and move p95 latency | At most 1 second | 20 timed requests each, timed by the person running the check with curl against the local stack |

## Logs & Tracing

Logs are the container output (`docker compose logs api`). Expected rule errors (404, 409) are answered but not logged; unexpected errors log their stack. No aggregation service, tracing or dashboard is used.

## Assumptions & Open Questions

- Open questions: None.
