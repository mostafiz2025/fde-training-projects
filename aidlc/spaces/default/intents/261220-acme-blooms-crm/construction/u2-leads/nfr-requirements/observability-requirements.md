# Observability Requirements: u2-leads

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `functional-design/rules.md` (BR2.1 to BR2.12); answers Q1 to Q3 (all A). [Q1]

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR4.7 | Database and rule errors are answered with their status code in the standard error shape, never swallowed | A test checks the status code and the error shape of a 409 and a 404 |
| NFR-U2.5 | Unexpected server errors are logged and the request body is never logged, so passwords and phone numbers stay out; expected rule errors are answered but not logged | Checked by reading the code; no automated test (known limit) |

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to all. [assumption]
- Open questions: None.
