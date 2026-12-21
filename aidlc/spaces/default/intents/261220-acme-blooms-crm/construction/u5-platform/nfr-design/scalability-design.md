# Scalability Design: u5-platform

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (performance, security, reliability, scalability, observability and tech-stack decisions); answers Q1 and Q2 (both A). [Q1]

- NFR-U5.3: one container for each service on one host; the named volume db-data keeps the data between runs and docker compose down -v deletes it.

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to both. [assumption]
- Open questions: None.
