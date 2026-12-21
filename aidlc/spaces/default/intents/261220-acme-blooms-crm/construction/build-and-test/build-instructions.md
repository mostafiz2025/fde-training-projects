# Build Instructions

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- The code summaries, plans and unit test instructions of u1-foundation to u5-platform, and their NFR requirements and design. [scope]

## Prerequisites

Node.js 22 or newer, GNU Make, Docker with Docker Compose. Tests do not need a database.

## Steps

1. Install: `make install` (backend and frontend packages).
2. Environment: `make env` creates `.env` from `.env.example`; set POSTGRES_PASSWORD and JWT_SECRET (the stack refuses to start without them).
3. Lint: `make lint` (ESLint, Prettier and stylelint).
4. Build: `make build` (Nest build and Next.js build).
5. Run: `docker compose up --build`, then `docker compose ps`.

## Verification

`make build` exits 0; `docker compose ps` shows db, api and web healthy; `curl http://localhost:3001/health` answers 200.

## Troubleshooting

- A changed NEXT_PUBLIC_API_URL needs `docker compose up --build` because it is fixed when the web image is built.
- A failed migration or seed stops the api; read the cause with `make logs`.
- If the frontend test run fails with `Cannot read properties of undefined (reading 'config')`, run it again; the cause is not known (see test-results.md).

## Assumptions & Open Questions

- Open questions: None.
