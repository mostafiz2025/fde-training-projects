# NFR Requirements (u2-leads): Questions

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10, `functional-design/rules.md` (BR2.1 to BR2.12), `team-practices.md`. [scope]

## Question 1

What performance and scale targets apply to the lead list, search and status moves?

A. A small shop (a handful of users, hundreds of leads): list, search, create, edit and status move each answer within 1 second (95th percentile over 20 requests with the seed data); the list is ordered newest first and needs no paging; the database indexes lead status, owner and creation time.
X. Other (please specify)

[Answer]: A

## Question 2

What security and data-integrity requirements apply?

A. Every lead route needs a valid token; a salesperson never reaches another person's lead (404); the unique phone index is the final guard against duplicates; the status change and its history are one transaction; money is a fixed-point decimal sent as a string; unknown fields in a body are refused; no secret in git.
X. Other (please specify)

[Answer]: A

## Question 3

What reliability, observability and stack requirements apply?

A. A failed transaction leaves no half-written lead, history or change row; database errors are logged with the status code and never swallowed; the same stack as u1 (NestJS 11, Prisma 6, PostgreSQL 16, Jest with the 80% floor); each business rule has at least one test named after the case.
X. Other (please specify)

[Answer]: A
