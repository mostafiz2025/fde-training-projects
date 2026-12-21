# CI/CD Pipeline: u4-web

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-design/*.md` (security, reliability, observability, logical components), `team-practices.md`; answers Q1 and Q2 (both A). [Q1]

There is no CI workflow and no deployment step (course rule).

1. Build: `make install` installs both packages.
2. Check: `make lint` runs ESLint, Prettier and stylelint.
3. Test: `make test` runs Jest and Vitest with the coverage floors. The page components and the small-screen layout have no automated test (known limit); `make build` is not a gate before a commit, the web image build in step 4 is the first full build.
4. Run: `docker compose up` builds and starts the web container and shows health.

| Stage | Gate |
|---|---|
| lint | reports nothing |
| test | all tests pass, coverage at least 80% for statements, functions and lines and 70% for branches (the floors in frontend/vitest.config.mts, measured on lib/ only) |
| run | web, api and db healthy |

## Assumptions & Open Questions

- Open questions: None.
