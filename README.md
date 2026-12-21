# Acme Blooms CRM: Leads and Pipeline

A small CRM for Acme Blooms, a flower shop. Customers ask about wedding and event flowers by phone, Facebook or the website. Every enquiry (a lead) is saved in one place with one salesperson in charge, and the owner can see how much money is coming.

## What it does

1. **Record:** save a lead with name, phone, source (Phone, Facebook, Website), a note and an expected amount in taka.
2. **Check:** the same phone cannot be saved twice, however it is typed (`01711-000000` and `+8801711000000` are the same number).
3. **Flow:** a lead moves New, Proposal sent, then Won or Lost. Lost needs a reason. A Won or Lost lead is closed and does not move again.
4. **Edit:** a salesperson corrects name, phone, source, note and amount of their own open leads; the owner can edit any open lead and reassign it. Status is never changed by an edit, closed leads cannot be edited, and every edit is kept (field, old value, new value, who, when).
5. **Find:** search leads by name or phone, newest first.
6. **Access:** each lead has one salesperson. A salesperson sees only their own leads; the owner sees all.
7. **Time:** every lead shows the date it came in, and open leads with no status change for 7 days are marked Waiting (editing details does not reset it).
8. **Numbers:** each step shows how many leads it has and their total amount.
9. **Screens:** a sidebar with Dashboard (KPI cards, pipeline overview, recent activity, recent leads), Leads (search and filters), Pipeline (four columns with a Move to action) and Users (owner only).
10. **History:** every step change is kept with who made it and when.

Not in scope: reminders, teams, quotations, emails, file uploads.

## Stack

NestJS (REST, JWT, role checks), Next.js, PostgreSQL with Prisma, Docker Compose.

## Run it with Docker

Needs Docker and Docker Compose.

```bash
cp .env.example .env      # or: make env
docker compose up --build # or: make up
```

- Web: http://localhost:3000 (change `WEB_PORT` in `.env` if the port is busy)
- API: http://localhost:3001 (health check at `/health`)
- The API applies the database migrations on start and, with `SEED_ON_START=true`, loads demo data.
- If the migration or the seed fails, the API stops and the web never starts; read the cause with `make logs`.
- `NEXT_PUBLIC_API_URL` is fixed when the web image is built. If you change it (or `API_PORT`) in `.env`, run `docker compose up --build` again.

Check and stop:

```bash
docker compose ps    # shows db, api and web and whether each is healthy
make logs            # follow the output of every service
make down            # or: docker compose down  (add -v to delete the database volume too)
```

Local use only: the placeholder secrets in `.env.example`, the demo password and the database port 5432 (published on all interfaces of your machine) are for trying the project on your own computer. Change them before using the stack anywhere else. No service restarts by itself; if one stops, run `docker compose up` again.

Demo users (password `Password@123`, set by `SEED_PASSWORD`):

| Email | Role |
| --- | --- |
| owner@acmeblooms.test | Owner (sees all leads) |
| karim@acmeblooms.test | Salesperson |
| sumi@acmeblooms.test | Salesperson |

## Develop and test

Needs Node.js 22 or newer and GNU Make. Tests do not need a database.

```bash
make install   # install backend and frontend dependencies
make test      # run all tests with coverage
make lint      # run all linters
make build     # build both apps
make help      # list every target
```

To run the API without Docker, start a database with `make db`, then `make migrate` and `make seed`. These two call npm directly and do not read `.env`, so set `DATABASE_URL` in your shell first (see `.env.example`).

## Where things are

| Path | What |
| --- | --- |
| `backend/` | NestJS API, Prisma schema, migrations and seed |
| `frontend/` | Next.js web app |
| `docs/openapi.yaml` | API description |
| `aidlc-docs/inception/` | Requirements, architecture and ERD |
| `SUBMISSION.md` | What was built, how it was checked, known gaps |
