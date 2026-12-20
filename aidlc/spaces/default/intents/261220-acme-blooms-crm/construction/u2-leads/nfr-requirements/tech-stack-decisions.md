# Tech Stack Decisions: u2-leads

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `functional-design/rules.md` (BR2.1 to BR2.12); answers Q1 to Q3 (all A). [Q1]

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR6.2 | The same stack as the foundation unit: NestJS 11 with TypeScript strict, Prisma 6, PostgreSQL 16; Jest with the 80% line floor; each business rule BR2.1 to BR2.12 has at least one test named after the case | make test passes with coverage at or above the floor |

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to all. [assumption]
- Open questions: None.
