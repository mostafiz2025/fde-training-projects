# Performance Requirements: u5-platform

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `unit-of-work.md` (U5); answers Q1 to Q3 (all A). [Q1]

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR-U5.1 | A cold start of the stack reaches healthy within the health-check budget: about 50 seconds for the database (10 tries 5 seconds apart) and about 2 minutes for the api and for the web (a 20 second start period and then 20 tries 5 seconds apart) | docker compose ps shows db, api and web healthy after docker compose up on a laptop; not timed automatically (known limit) |

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to all. [assumption]
- Ids of the form NFRn.m extend the parent requirement NFRn of requirements.md; ids NFR-U5.n belong to this Unit only. [assumption]
- Open questions: None.
