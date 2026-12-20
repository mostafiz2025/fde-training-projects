# Scalability Requirements: u1-foundation

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `functional-design/rules.md`; answers Q1 to Q3 (all A). [Q1]

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR7.2 | The load is a handful of users and hundreds of leads; one api container and one database are enough and no scaling work is planned | The stack runs on one machine with Docker Compose |

## Assumptions & Open Questions

- Open questions: None.
