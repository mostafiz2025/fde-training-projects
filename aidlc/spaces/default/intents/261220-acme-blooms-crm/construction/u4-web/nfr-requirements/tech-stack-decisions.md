# Tech Stack Decisions: u4-web

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `functional-design/rules.md` (BR4.1 to BR4.13); answers Q1 to Q3 (all A). [Q1]

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR6.4 | Next.js 15, React 19, TypeScript strict and Tailwind v4; the helpers in lib/ are unit tested with Vitest at an 80% line floor, while the page components have no automated test and are checked by the type checker and the linters only; each helper rule has a test named after the case | make test passes with coverage at or above the floor and make lint reports nothing |

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to all. [assumption]
- Ids of the form NFRn.m extend the parent requirement NFRn of requirements.md; ids NFR-U4.n belong to this Unit only. [assumption]
- Open questions: None.
