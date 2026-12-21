# Reliability Requirements: u5-platform

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `unit-of-work.md` (U5); answers Q1 to Q3 (all A). [Q1]

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR7.1 | docker compose up starts db, api and web, each with a health check; the api waits for a healthy database and the web waits for a healthy api; the api applies the migrations and loads the demo data when SEED_ON_START is true | docker compose ps shows three healthy services and the login of a demo user works; this was checked by hand, not by an automated test |
| NFR-U5.2 | The seed can run twice without duplicating a user or a lead; Compose sets no restart policy, so a stopped service is restarted by hand | Read from prisma/seed.ts: every row is an upsert; no automated test runs the seed twice (known limit) |

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to all. [assumption]
- Ids of the form NFRn.m extend the parent requirement NFRn of requirements.md; ids NFR-U5.n belong to this Unit only. [assumption]
- Open questions: None.
