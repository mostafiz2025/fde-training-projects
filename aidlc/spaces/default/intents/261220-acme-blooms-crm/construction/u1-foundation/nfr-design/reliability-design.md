# Reliability Design: u1-foundation

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (performance, security, scalability, reliability, observability and tech-stack decisions), `functional-spec.md`, `contract-summary.md`; answers Q1 and Q2 (both A). [Q1]

- NFR7.1: the api container starts only after the database health check passes, applies migrations, then optionally loads seed data.
- NFR7.3: the exception filter turns every error into the one answer shape and logs the status code and message; no error is swallowed.

## Assumptions & Open Questions

- Open questions: None.
