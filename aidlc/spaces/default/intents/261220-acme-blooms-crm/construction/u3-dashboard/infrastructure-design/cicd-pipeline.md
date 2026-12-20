# CI/CD Pipeline: u3-dashboard

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-design/*.md` (security, reliability, observability, logical components), `team-practices.md`; answers Q1 and Q2 (both A). [Q1]

There is no CI workflow and no deployment step (course rule).

1. Build: `make install` installs both packages.
2. Check: `make lint` runs ESLint, Prettier and stylelint.
3. Test: `make test` runs Jest and Vitest with the 80% coverage floor, including the dashboard tests.
4. Run: `docker compose up` starts the stack and shows health.

| Stage | Gate |
|---|---|
| lint | reports nothing |
| test | all tests pass, coverage at least 80% for statements, functions and lines and 70% for branches (the floors set in backend/package.json) |
| run | api and db healthy |

Rollback is `git revert` of the commit and a restart; this Unit has no migration to undo. Secrets: only `.env.example` is committed.

## Assumptions & Open Questions

- Open questions: None.
