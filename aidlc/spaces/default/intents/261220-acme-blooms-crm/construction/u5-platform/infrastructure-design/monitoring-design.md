# Monitoring Design: u5-platform

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-design/*.md` (security, performance, reliability, scalability, observability, logical components), `team-practices.md`; answers Q1 and Q2 (both A). [Q1]

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| Service health | docker compose ps (the health checks) | db healthy within about 50 seconds, api and web within about 2 minutes | NFR-U5.1, NFR7.1 |
| Service output | make logs | read by a person | NFR-U5.4 |
| Seed repeat | A second seed run | no duplicate user or lead | NFR-U5.2; checked by reading the upserts, not by a test |

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| A service unhealthy | docker compose ps shows unhealthy or exited | High | The person running the stack; no restart policy is set, so recovery is manual with docker compose up; failures after start-up are only noticed by running docker compose ps or make logs |

## Assumptions & Open Questions

- Open questions: None.
