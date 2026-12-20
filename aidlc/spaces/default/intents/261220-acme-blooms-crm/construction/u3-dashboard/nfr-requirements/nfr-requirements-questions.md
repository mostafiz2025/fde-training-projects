# NFR Requirements (u3-dashboard): Questions

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10, `functional-design/rules.md` (BR3.1 to BR3.4), `team-practices.md`. [scope]

## Question 1

What performance and scale targets apply to the dashboard stats and the activity feed?

A. A small shop (about 10 users, hundreds of leads): the stats and the activity feed each answer within 1 second (95th percentile over 20 requests, with the seed data extended to 500 leads on a laptop with 4 CPU cores); the stats are one grouped database query and the activity is two small queries; no cache and no paging.
X. Other (please specify)

[Answer]: A

## Question 2

What security and data-integrity requirements apply?

A. Both routes need a valid token; a salesperson's numbers and feed are limited to their own leads; the unit only reads and never writes; totals are exact decimals sent as strings, never floating-point; no secret in git.
X. Other (please specify)

[Answer]: A

## Question 3

What reliability, observability and stack requirements apply?

A. A database failure answers the standard 500 error shape and is logged by the foundation exception filter; the same stack as u1 and u2 (NestJS 11, Prisma 6, PostgreSQL 16, Jest with the 80% floor); each business rule BR3.1 to BR3.4 has at least one test named after the case.
X. Other (please specify)

[Answer]: A
