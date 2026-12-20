# Scalability Requirements: u2-leads

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `functional-design/rules.md` (BR2.1 to BR2.12); answers Q1 to Q3 (all A). [Q1]

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR-U2.3 | A small shop (a handful of users, hundreds of leads) is the target: one api container and one database, no paging of the list; paging is added if a shop passes 1000 leads | The list answers all 500 leads of the extended check in one response within NFR-U2.1 |

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to all. [assumption]
- Open questions: None.
