# Performance Requirements: u1-foundation

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `functional-design/rules.md`; answers Q1 to Q3 (all A). [Q1]

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR4.2 | Login and the user list answer within 1 second on a normal laptop with the seed data | A timed request returns in under 1 second |
| NFR4.3 | Password checking uses a hash cost that keeps login within that 1 second | Same timed request |

## Assumptions & Open Questions

- Open questions: None.
