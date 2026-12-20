# Observability Requirements: u1-foundation

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `functional-design/rules.md`; answers Q1 to Q3 (all A). [Q1]

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR7.4 | `GET /health` answers 200 when the database answers and is used by the Compose health check | The Compose status shows the api healthy |
| NFR4.4 | Each failed request is logged with its status code and message | The log shows the code for a 401 |

## Assumptions & Open Questions

- Open questions: None.
