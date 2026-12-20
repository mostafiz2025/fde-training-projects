# Performance Design: u1-foundation

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (performance, security, scalability, reliability, observability and tech-stack decisions), `functional-spec.md`, `contract-summary.md`; answers Q1 and Q2 (both A). [Q1]

- Meets NFR4.2: login does one indexed read by email and one password comparison; the user list is one read of a few rows. No cache is needed.
- Meets NFR4.3: the password hasher uses bcrypt cost 10, which keeps login far under the 1-second budget.

## Assumptions & Open Questions

- Open questions: None.
