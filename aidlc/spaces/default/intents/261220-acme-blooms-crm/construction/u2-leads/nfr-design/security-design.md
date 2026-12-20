# Security Design: u2-leads

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (performance, security, scalability, reliability, observability and tech-stack decisions), `functional-spec.md`, `contract-summary.md`; answers Q1 and Q2 (both A). [Q1]

- NFR2.4: the foundation unit global guard protects every lead route; a request without a valid token gets 401.
- NFR2.2: one lookup method returns the lead or answers 404 when the person is a salesperson who does not own it; read, edit, status move and history all call it.
- NFR3.2: DTOs with the global validation pipe refuse unknown fields, such as status in an edit, with 400.
- NFR2.5: the unique phone index is the last guard; its violation (Prisma code P2002) is mapped to 409.
- NFR10.1: money is a Prisma Decimal in the database and turned into a string at the edge, never a floating-point number.
- NFR5.2: seed leads use fake names and numbers; nothing secret is committed.

## Assumptions & Open Questions

- Open questions: None.
