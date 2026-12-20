# Observability Design: u1-foundation

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (performance, security, scalability, reliability, observability and tech-stack decisions), `functional-spec.md`, `contract-summary.md`; answers Q1 and Q2 (both A). [Q1]

- `GET /health` runs a trivial database query and answers 200 when it works; Docker Compose uses it as the health check.
- The exception filter logs each failed request with status code and message (plain text log lines). There is no metrics or tracing service at this scale.

## Assumptions & Open Questions

- Open questions: None.
