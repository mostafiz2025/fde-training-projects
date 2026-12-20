# Reliability Design: u2-leads

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (performance, security, scalability, reliability, observability and tech-stack decisions), `functional-spec.md`, `contract-summary.md`; answers Q1 and Q2 (both A). [Q1]

- NFR-U2.4: a status move and an edit run inside one `prisma.$transaction` together with their history rows, so a failure leaves none of them written. The open and allowed-move checks run before the transaction and the update does not re-check the old status, so two moves sent at the same instant could both pass and write two history rows (known limit, see functional design).

## Assumptions & Open Questions

- Open questions: None.
