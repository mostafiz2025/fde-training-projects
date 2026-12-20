# Performance Requirements: u2-leads

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `functional-design/rules.md` (BR2.1 to BR2.12); answers Q1 to Q3 (all A). [Q1]

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR-U2.1 | With the seed data (about 10 leads, extended to 500 leads for the check), on a laptop with 4 CPU cores and the api and database running, list, search, create, edit and status move each answer with a 95th percentile of at most 1 second over 20 requests each (BR2.11) | 20 timed requests per action, p95 at most 1 second |
| NFR-U2.2 | The lead list is ordered newest first and the database indexes status, owner with creation time, and creation time | The schema declares those three indexes |

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to all. [assumption]
- Open questions: None.
