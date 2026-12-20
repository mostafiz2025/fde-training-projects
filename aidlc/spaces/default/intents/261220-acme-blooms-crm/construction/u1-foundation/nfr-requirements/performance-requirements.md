# Performance Requirements: u1-foundation

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `functional-design/rules.md`; answers Q1 to Q3 (all A). [Q1]

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR4.2 | With the seed data (3 users, about 10 leads) login and the user list answer with a 95th percentile of at most 1 second over 20 requests on a laptop with 4 CPU cores | 20 timed requests, p95 at most 1 second |
| NFR4.3 | Passwords use bcrypt with cost 10 | The stored hash starts with `$2` and the cost segment reads 10 |

## Assumptions & Open Questions

- Open questions: None.
