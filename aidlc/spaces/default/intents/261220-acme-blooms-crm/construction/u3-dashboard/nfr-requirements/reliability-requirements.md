# Reliability Requirements: u3-dashboard

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `functional-design/rules.md` (BR3.1 to BR3.4); answers Q1 to Q3 (all A). [Q1]

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR4.8 | A database failure answers the standard error shape with status 500 and never a half answer | Read from the code: nothing in the dashboard module catches a database error, so it reaches the foundation exception filter; no dashboard test makes the query fail (known limit) |

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to all. [assumption]
- Open questions: None.
