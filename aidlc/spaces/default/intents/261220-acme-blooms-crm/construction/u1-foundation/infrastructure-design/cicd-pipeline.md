# CI/CD Pipeline: u1-foundation

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-design/*.md` (security, reliability, observability, logical components), `team-practices.md`; answers Q1 and Q2 (both A). [Q1]

There is no CI workflow and no deployment step (course rule).

1. Build: `make install` installs both packages.
2. Check: `make lint` runs ESLint, Prettier and stylelint.
3. Test: `make test` runs Jest and Vitest with the 80% coverage floor.
4. Run: `docker compose up` starts the stack; health checks show it is ready.

| Stage | Gate |
|---|---|
| lint | reports nothing |
| test | all tests pass, coverage at least 80% |
| run | api and db healthy |

Rollback is `git revert` of the commit and a restart; there is no environment promotion or feature flag. Secrets: only `.env.example` is committed.

## Assumptions & Open Questions

- Open questions: None.
