# Acme Textiles Leave Management

Leave requests for a garment factory, replacing paper slips and a balance spreadsheet. Employees apply for Casual, Sick or Annual leave and see the working days and the balance left before sending. Line managers approve or reject their own team's requests with a comment, the HR officer decides line managers' requests and can view every record, and an approved request gives the requester a PDF letter that prints Bangla names correctly.

The system refuses a request that is longer than the balance, overlaps another one, starts in the past, ends before it starts or crosses the year end. Friday and Saturday are not counted, and "today" means today in Dhaka (UTC+6).

| Part | Folder | Built with |
|---|---|---|
| REST API | `api/` | NestJS, Prisma, PostgreSQL |
| Web application | `web/` | Next.js |
| Browser tests | `e2e/` | Playwright |
| API description | `docs/api/openapi.yaml` | OpenAPI 3 |
| Planning and design | `aidlc-docs/` | Requirements, stories, architecture diagram, ERD |

## Setup

You need Docker with Docker Compose. Nothing else has to be installed to run or test the system.

1. Copy the settings file:

   ```sh
   cp .env.example .env
   ```

2. In `.env`, replace every value that starts with `change-me`:
   - `POSTGRES_PASSWORD`: letters and digits only, because it is part of a database address
   - `JWT_SECRET`: at least 32 characters
   - `SEED_PASSWORD`: at least 8 characters; every seeded account gets it

3. Build and start:

   ```sh
   docker compose up --build
   ```

The API applies the database migrations and adds the seed data on each start. The seed only creates what is missing and never resets a balance.

If port 3000 or 3001 is busy, change `WEB_PORT` or `API_PORT` in `.env`. When `WEB_PORT` changes, change `WEB_ORIGIN` to match.

## Usage

Open <http://localhost:3000> and sign in with one of the seeded accounts and your `SEED_PASSWORD`.

| Email | Name | Role |
|---|---|---|
| `rahima@acme.test` | Rahima Begum | Employee in Karim's team |
| `saiful@acme.test` | মোঃ সাইফুল ইসলাম | Employee in Karim's team |
| `jamal@acme.test` | Jamal Hossain | Employee in Farhana's team |
| `shirin@acme.test` | শিরিন আক্তার | Employee in Farhana's team |
| `karim.manager@acme.test` | Karim Uddin | Line manager, also decides the HR officer's requests |
| `farhana.manager@acme.test` | ফারহানা ইসলাম | Line manager |
| `nasrin.hr@acme.test` | Nasrin Akter | HR officer |

- **Apply for leave:** pick a type and both dates to see the days used and the balance left, add a reason and send.
- **My requests:** follow the status, cancel a pending request (employees only) and download the letter of an approved one. Saiful's account has an approved request to try.
- **Requests to decide:** pending requests come first; write a comment and approve or reject.
- **Team records** and **All records:** balances and requests, searchable by name in Bangla or English.

The API is described in `docs/api/openapi.yaml` and listens on <http://localhost:3001>. It uses a session cookie, and every request other than GET needs an `Origin` header equal to `WEB_ORIGIN`.

Every signed-in person also has Notifications, Profile (work details, phone number, photo, leave summary) and Settings (change the password) in the side menu.

## Test

Run every test with one command. It needs only Docker and no `.env` file; temporary passwords are made for each run.

```sh
make test        # or, without make: sh scripts/test.sh
```

It runs the API unit, API and PDF tests, the web component tests and the Playwright browser tests, then removes its containers. Coverage reports are written to `api/coverage/` and `web/coverage/`.

```sh
make install     # or: docker compose build
make lint        # or: sh scripts/lint.sh
```

The browser tests can also be run on their own. Playwright starts its own copy of the application on port 3200 with temporary passwords, and removes it afterwards:

```sh
cd e2e && npm ci && npx playwright install chromium && npx playwright test
```

The linters check for warnings, complexity above 15 and duplication above 5%. Packages are checked with `npm audit --audit-level=high` in `api/`, `web/` and `e2e/`.

## Known limitations

- Changing the password does not end sessions already open elsewhere; they end when they expire.
- Notifications are read from the requests themselves: there is no unread mark and no email.
- Signing out deletes the cookie but does not revoke a token that was already copied; it expires within 8 hours.
- The browser tests expect a freshly seeded database, which `scripts/test.sh` creates.
