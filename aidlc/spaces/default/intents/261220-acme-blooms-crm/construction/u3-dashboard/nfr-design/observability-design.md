# Observability Design: u3-dashboard

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (performance, security, scalability, reliability, observability and tech-stack decisions), `functional-spec.md`, `contract-summary.md`; answers Q1 and Q2 (both A). [Q1]

- NFR-U3.4: an unexpected error reaches the foundation exception filter, which logs its stack; the request body is never logged. Rule errors raised as HTTP exceptions (such as 401 or 404) are answered but not logged, while any other error is logged with its stack (known limit shared with u2).

## Assumptions & Open Questions

- Open questions: None.
