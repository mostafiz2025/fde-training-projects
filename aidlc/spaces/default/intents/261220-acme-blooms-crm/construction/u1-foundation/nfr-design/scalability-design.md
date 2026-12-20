# Scalability Design: u1-foundation

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (performance, security, scalability, reliability, observability and tech-stack decisions), `functional-spec.md`, `contract-summary.md`; answers Q1 and Q2 (both A). [Q1]

- NFR7.2: one api container and one database serve up to 10 users and 1000 leads. No partitioning, cache tier or queue is needed; the api is stateless (the token carries the identity), so more containers could be added later without change.

## Assumptions & Open Questions

- Open questions: None.
