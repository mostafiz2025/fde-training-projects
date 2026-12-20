# Logical Components: u2-leads

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (performance, security, scalability, reliability, observability and tech-stack decisions), `functional-spec.md`, `contract-summary.md`; answers Q1 and Q2 (both A). [Q1]

| Component | Role | Failure domain |
|---|---|---|
| LeadsService | Create, read, list, edit and move leads; one lookup that answers 404 for another salesperson | The api process |
| LeadRules | Pure functions: allowed moves, closed check, Waiting check | The api process |
| PhoneNormalizer | One function that turns any phone format into +8801XXXXXXXXX | The api process |
| LeadHistoryService | Writes and reads status history and edit history rows | The api and database |
| Prisma client | Transactions and the indexed queries | The api and database |

The guard, the validation pipe and the exception filter come from the foundation unit u1-foundation and are used here unchanged. The P2002 to 409 mapping is written in both create and update.

All components live in the api container; the only shared resource is the PostgreSQL database. Database failure shows in `/health` of the foundation unit.

## Assumptions & Open Questions

- Open questions: None.
