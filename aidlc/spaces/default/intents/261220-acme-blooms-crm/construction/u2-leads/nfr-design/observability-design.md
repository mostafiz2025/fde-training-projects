# Observability Design: u2-leads

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (performance, security, scalability, reliability, observability and tech-stack decisions), `functional-spec.md`, `contract-summary.md`; answers Q1 and Q2 (both A). [Q1]

- NFR4.7: errors go through the foundation exception filter, which answers in the standard shape with the status code and never swallows an error.
- NFR-U2.5: the filter writes the stack of an unexpected (non-HTTP) error to the log and logs nothing for an expected rule error such as 404 or 409, which the caller sees in the answer; it never writes the request body, so passwords and phone numbers are not logged. Logging the status code of expected errors is not built (known limit).

## Assumptions & Open Questions

- Open questions: None.
