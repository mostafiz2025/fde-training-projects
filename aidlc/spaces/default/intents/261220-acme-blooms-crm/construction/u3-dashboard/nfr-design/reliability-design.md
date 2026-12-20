# Reliability Design: u3-dashboard

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (performance, security, scalability, reliability, observability and tech-stack decisions), `functional-spec.md`, `contract-summary.md`; answers Q1 and Q2 (both A). [Q1]

- NFR4.8: a database error is not caught in the module; the two activity queries run together, so a failure of either fails the whole answer, which the foundation exception filter turns into the standard 500 shape. No half answer is returned.

## Assumptions & Open Questions

- Open questions: None.
