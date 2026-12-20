# Scalability Requirements: u1-foundation

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `functional-design/rules.md`; answers Q1 to Q3 (all A). [Q1]

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR7.2 | The design target is up to 10 users and 1000 leads; one api container and one database serve it with no scaling work | Login and the user list still meet NFR4.2 with 1000 leads loaded |

## Assumptions & Open Questions

- Open questions: None.
