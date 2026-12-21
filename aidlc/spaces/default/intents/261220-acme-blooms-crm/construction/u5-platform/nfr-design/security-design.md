# Security Design: u5-platform

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (performance, security, reliability, scalability, observability and tech-stack decisions); answers Q1 and Q2 (both A). [Q1]

- NFR5.5: settings come from .env, which make env creates from .env.example and which git ignores; POSTGRES_PASSWORD and JWT_SECRET use the required form of Compose so the stack stops with a message when either is missing; the placeholder values, the SEED_PASSWORD default and the database port published on the host are for local use only, and the README says so; NEXT_PUBLIC_API_URL is fixed when the web image is built, so changing it in .env needs docker compose up --build, and the README says so.

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to both. [assumption]
- Open questions: None.
