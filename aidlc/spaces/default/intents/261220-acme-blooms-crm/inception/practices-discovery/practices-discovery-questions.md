# Practices Discovery Questions

These questions settle how the work is done on this project. Suggested answers come from the framework defaults and the person's stated course rules; the person decides.

## Q1. [Team] How do changes reach the main branch?
Context: the integration branch is `main`. Even as a solo developer, a pull request leaves a readable history of each change.

A. By pull request (each feature branch is merged through a pull request)
B. By direct push to `main`
X. Other (please specify)

[Answer]: A

## Q2. [Team] Build a thin end-to-end slice first?
Context: a walking skeleton is a minimal version that runs the whole way through (database, API, web page), built first to prove the pieces connect before the real features go in.

A. Yes, build the thin slice first, and prove it with `make test` plus `docker compose up` health checks
B. No, build the features unit by unit without a skeleton first
X. Other (please specify)

[Answer]: A

## Q3. [Quality] When are the tests written?
Context: the business rules (phone normalization, pipeline transitions, Lost needs a reason, closed leads cannot change, 7-day Waiting, role access) each need a test named after the case.

A. After the code, layer by layer (test-after)
B. Before the code, for every piece (TDD)
C. Mixed: scenarios for the business rules first, other tests after the code (custom)
X. Other (please specify)

[Answer]: A

## Q4. [Quality] What is the minimum test coverage?
Context: `make test` must print a coverage report, and the floor may not be lowered later just to pass.

A. 80% line coverage
B. 70% line coverage
C. 90% line coverage
X. Other (please specify)

[Answer]: A

## Q5. [Operations] Where does the project run, and is there an automatic check on GitHub?
Context: the brief asks for Docker and Docker Compose only; it does not ask for a cloud deployment.

A. Local Docker Compose only, no CI workflow
B. Local Docker Compose, plus a GitHub Actions workflow that runs lint and tests
X. Other (please specify)

[Answer]: A

## Q6. [Developer] What code style rules apply?
Context: linters must report nothing before every push, and money must never use floating point.

A. TypeScript strict mode, ESLint + Prettier (and stylelint for CSS) through one `make lint`, money as Prisma `Decimal`, one shared phone-normalization function
X. Other (please specify)

[Answer]: A
