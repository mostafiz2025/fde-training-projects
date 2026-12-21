# Reliability Design: u5-platform

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (performance, security, reliability, scalability, observability and tech-stack decisions); answers Q1 and Q2 (both A). [Q1]

- NFR7.1: the api start command applies the migrations, loads the demo data when SEED_ON_START is true and starts the server, so a fresh database becomes usable with no manual step; a migration or seed failure stops the api, and with no restart policy web never starts, which is the intended fail-fast behaviour; the developer reads the cause with make logs.
- NFR-U5.2: the seed upserts each user by email and each lead by phone, so a second run changes nothing; no restart policy is set, so recovery of a stopped service is by hand with docker compose up.

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to both. [assumption]
- Open questions: None.
