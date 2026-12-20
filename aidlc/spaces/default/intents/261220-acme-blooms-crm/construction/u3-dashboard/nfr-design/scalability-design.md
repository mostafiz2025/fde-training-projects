# Scalability Design: u3-dashboard

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (performance, security, scalability, reliability, observability and tech-stack decisions), `functional-spec.md`, `contract-summary.md`; answers Q1 and Q2 (both A). [Q1]

- NFR-U3.3: one api container and one database serve the target shop; the stats and the feed need no cache and no paging because the feed is capped at 10 rows.

## Assumptions & Open Questions

- Open questions: None.
