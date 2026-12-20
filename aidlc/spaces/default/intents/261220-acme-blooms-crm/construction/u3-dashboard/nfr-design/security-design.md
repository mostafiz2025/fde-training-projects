# Security Design: u3-dashboard

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (performance, security, scalability, reliability, observability and tech-stack decisions), `functional-spec.md`, `contract-summary.md`; answers Q1 and Q2 (both A). [Q1]

- NFR2.6: the foundation unit global guard protects both routes (401 without a token); the same scope rule is applied in both methods, all leads for the owner and only the person's own leads for a salesperson; the rule is a one-line condition written in each method, not in a shared helper (a known limit: the person approved a wording that said one place builds it, and the code does not do that).
- NFR10.2: the sum comes from the database as an exact decimal and is formatted with two places by decimal.js, so the answer is a string such as 0.30, never a floating-point number.
- NFR-U3.2: the module calls only read methods (groupBy and findMany) of the database client; it has no create, update or delete call.
- NFR5.3: nothing secret is read or written by this module; seed data is fake.

## Assumptions & Open Questions

- Open questions: None.
