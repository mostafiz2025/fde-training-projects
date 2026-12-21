# Performance Design: u5-platform

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (performance, security, reliability, scalability, observability and tech-stack decisions); answers Q1 and Q2 (both A). [Q1]

- NFR-U5.1: start order is db, then api, then web, each gated by the health check of the one before; the budgets are about 50 seconds for db and about 2 minutes for api and web.

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to both. [assumption]
- Open questions: None.
