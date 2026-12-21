# NFR Requirements (u5-platform): Questions

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10, `unit-of-work.md` (U5 u5-platform), `stories.md` US7.1 to US7.4, `team-practices.md`. [scope]

## Question 1

What start-up, health and configuration requirements apply to the Compose stack?

A. `docker compose up` (or `make up`, which first creates `.env` from `.env.example`) starts the database, the api and the web, each with a health check, and each service waits for the healthy one before it; the api applies the migrations and loads the demo data when SEED_ON_START is true; the stack refuses to start with a clear message when POSTGRES_PASSWORD or JWT_SECRET is missing; all settings come from environment variables; only `.env.example` with fake values is committed. Compose sets no restart policy, so a stopped service is restarted by hand.
X. Other (please specify)

[Answer]: A

## Question 2

What install, test, lint and secret requirements apply?

A. `make install` then `make test` pass on a fresh clone and print coverage for both packages, with the floors of 80% statements, functions and lines and 70% branches left unchanged; `make lint` reports nothing; the seed can run twice without duplicating anything (it upserts); the demo accounts and the SEED_PASSWORD default are fake and for local trying only; no real secret or `.env` is in git.
X. Other (please specify)

[Answer]: A

## Question 3

What documentation requirements apply?

A. `docs/openapi.yaml` lists every endpoint of the SRS endpoint table, including `/health`, `/dashboard/stats` and `/dashboard/activity`; the README explains setup, start and stop and the demo accounts; `SUBMISSION.md` states what was built, how AI-DLC was used and the known gaps honestly; there is no CI workflow and no cloud deploy (course rule).
X. Other (please specify)

[Answer]: A
