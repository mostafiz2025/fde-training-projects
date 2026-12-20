# Tech Stack Decisions: u3-dashboard

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `functional-design/rules.md` (BR3.1 to BR3.4); answers Q1 to Q3 (all A). [Q1]

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR6.3 | The same stack as u1 and u2: NestJS 11 with TypeScript strict, Prisma 6, PostgreSQL 16, decimal.js for exact sums; Jest with the 80% line floor; each business rule BR3.1 to BR3.4 has at least one test named after the case | make test passes with coverage at or above the floor |

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to all. [assumption]
- Open questions: None.
