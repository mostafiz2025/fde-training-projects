# Performance Requirements: u3-dashboard

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `functional-design/rules.md` (BR3.1 to BR3.4); answers Q1 to Q3 (all A). [Q1]

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR-U3.1 | With the seed data extended to 500 leads, on a laptop with 4 CPU cores and the api and database running, the stats and the activity feed each answer with a 95th percentile of at most 1 second over 20 requests (BR3.1, BR3.4) | 20 timed requests each, p95 at most 1 second, timed with curl against the local stack after creating 500 leads through the lead create route; history and change rows are not added, so the activity feed is timed with the rows the seed makes |

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to all. [assumption]
- Open questions: None.
