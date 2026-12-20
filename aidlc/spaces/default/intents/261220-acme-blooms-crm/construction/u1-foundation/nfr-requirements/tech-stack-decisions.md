# Tech Stack Decisions: u1-foundation

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `functional-design/rules.md`; answers Q1 to Q3 (all A). [Q1]

| ID | Decision | Reason |
|---|---|---|
| NFR6.1 | NestJS 11 with TypeScript strict; Jest with an 80% coverage floor enforced in `make test` | NestJS 12 is ESM-only and broke Jest; the course asks for the floor |
| NFR1.4 | bcryptjs for hashing | Pure JavaScript, no native build step in Docker |
| NFR7.5 | Prisma 6 and PostgreSQL 16 | Typed schema and migrations; Decimal money support |
| NFR1.5 | JWT for the token | Stateless, 8-hour expiry |

## Assumptions & Open Questions

- Open questions: None.
