# Build and Test

## Instructions

| Purpose | Command (from the repository root) | Needs |
|---|---|---|
| Build the images | `make install` or `docker compose build` | Docker |
| Every test with coverage | `make test` or `sh scripts/test.sh` | Docker |
| Linters, type check and duplication | `make lint` or `sh scripts/lint.sh` | Docker |
| Package scan | `npm audit --audit-level=high` in `api/`, `web/` and `e2e/` | Node.js |
| Run the system | `docker compose up --build` | Docker and `.env` |

Unit tests are in `api/test/unit/`, API, database and PDF tests in `api/test/api/`, web component tests in `web/test/` and browser tests in `e2e/tests/`.

## Results

Run on 12 December 2026 from a fresh local clone on Windows 11 with Docker Desktop.

| Check | Result |
|---|---|
| `docker compose build` | Passed |
| API unit, API, database and PDF tests | 142 passed, 19 files; line coverage 96.4% |
| Web component tests | 18 passed, 6 files; line coverage 82.3% |
| Browser tests | 15 passed |
| Lint, type check | No errors or warnings; complexity limit 15 |
| Duplication | 0% |
| Package scan | No high or critical findings. 18 moderate findings in `api/` and in `web/`; none in `e2e/` |
| `docker compose up` with a new `.env` | All three services started; sign-in and both viewed screens worked |
| Secret scan of the commit history | No `.env` file, token or private key found |

The `make` program is not installed on the machine used, so the scripts and compose commands that the `Makefile` calls were run directly.

## QA checkpoints

QA-01 to QA-50 and QA-52 to QA-64 have automated tests that carry their numbers, and all passed.

## Manual checks

| Check | Result |
|---|---|
| QA-51: real labels and one style | Requests to decide (900 pixels wide) and Apply (375 pixels wide) were viewed: every control has a text label, one style, no filler text or emoji icons |
| Bangla name in the letter | The generated PDF was viewed: the name's characters join correctly. Text copied out of the PDF can show extra spaces inside Bangla words |
