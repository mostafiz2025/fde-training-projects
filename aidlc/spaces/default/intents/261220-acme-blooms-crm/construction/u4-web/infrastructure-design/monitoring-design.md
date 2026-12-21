# Monitoring Design: u4-web

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-design/*.md` (security, reliability, observability, logical components), `team-practices.md`; answers Q1 and Q2 (both A). [Q1]

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| Web health | The Compose health check fetches `/login` | A good answer within 5 seconds, 20 tries | Shows the pages are served |
| First content of a screen | A timed page open by hand | At most 2 seconds (NFR-U4.1) | Not measured automatically (known limit) |
| Failures | The message shown on the screen and the container log | read by a person | The browser keeps no log (NFR-U4.4) |

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| Web unhealthy | Compose reports the web container unhealthy | High | The person running the stack, by `docker compose ps`; Compose sets no restart policy, so recovery is manual |

## Assumptions & Open Questions

- Open questions: None.
