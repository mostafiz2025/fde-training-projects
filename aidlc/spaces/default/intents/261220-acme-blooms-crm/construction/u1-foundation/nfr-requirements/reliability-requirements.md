# Reliability Requirements: u1-foundation

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `functional-design/rules.md`; answers Q1 to Q3 (all A). [Q1]

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR7.1 | The api starts only after the database is healthy and applies migrations on start | `docker compose up` brings api and database to healthy in order |
| NFR7.3 | Errors are logged with their status code and never swallowed; a failed request returns the one error shape | A forced error returns the error shape and appears in the log |

## Assumptions & Open Questions

- Open questions: None.
