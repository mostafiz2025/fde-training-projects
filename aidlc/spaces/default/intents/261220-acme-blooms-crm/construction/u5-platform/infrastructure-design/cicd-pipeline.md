# CI/CD Pipeline: u5-platform

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-design/*.md` (security, performance, reliability, scalability, observability, logical components), `team-practices.md`; answers Q1 and Q2 (both A). [Q1]

There is no CI workflow and no deployment step (course rule).

1. Install: `make install`.
2. Check: `make lint` runs ESLint, Prettier and stylelint.
3. Test: `make test` runs Jest and Vitest with the coverage floors.
4. Run: `docker compose up --build` (or `make up`) and read `docker compose ps`.

| Stage | Gate |
|---|---|
| lint | reports nothing |
| test | all tests pass, coverage at or above 80% for statements, functions and lines and 70% for branches |
| run | db, api and web healthy |

## Assumptions & Open Questions

- Open questions: None.
