# Security Requirements: u5-platform

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `unit-of-work.md` (U5); answers Q1 to Q3 (all A). [Q1]

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR5.5 | Configuration comes from environment variables; only .env.example with fake values is committed; the stack refuses to start without POSTGRES_PASSWORD or JWT_SECRET; the demo accounts, the SEED_PASSWORD default, the placeholder values copied from .env.example and the database port published on the host are accepted for local use only, and the README says so | A search of the repository finds no real secret or .env; docker compose config fails with the Set ... in .env message when a required value is missing |

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to all. [assumption]
- Ids of the form NFRn.m extend the parent requirement NFRn of requirements.md; ids NFR-U5.n belong to this Unit only. [assumption]
- Open questions: None.
