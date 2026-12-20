# NFR Requirements (u1-foundation): Questions

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10, `functional-design/rules.md` (BR1.1 to BR1.6), `team-practices.md`. [scope]

## Question 1

What performance and scale targets apply to login and the user list?

A. A small shop (a handful of users, hundreds of leads): login and the user list answer within 1 second on a normal laptop; no scaling work beyond one api container and one database.
X. Other (please specify)

[Answer]: A

## Question 2

What security requirements apply?

A. Passwords stored only as hashes (bcrypt); token signed with a secret from the environment, valid 8 hours; the secret and seed password never in git (only `.env.example`); every route protected by a global guard except login and health; input validated with unknown fields refused; no password data in any answer; the same 401 message for wrong email or password.
X. Other (please specify)

[Answer]: A

## Question 3

What reliability and observability requirements apply, and which stack is fixed?

A. The api starts only after the database is healthy and applies migrations on start; `GET /health` reports healthy when the database answers; errors are logged with their status code and never swallowed. Stack as already chosen: NestJS 11, Prisma 6, PostgreSQL 16, bcryptjs, JWT; Jest with the 80% coverage floor.
X. Other (please specify)

[Answer]: A
