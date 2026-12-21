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

## Who can do what

| | Owner | Salesperson |
| --- | --- | --- |
| See leads | All leads | Only their own leads (another person's lead answers 404) |
| Create a lead | Yes, and must choose the salesperson in charge | Yes, always assigned to themselves |
| Edit an open lead | Any open lead, and can reassign it | Only their own open leads, cannot reassign |
| Move the status | Yes | Only their own leads |
| Users page | Yes | No (403, and the menu entry is hidden) |
| Dashboard numbers | All leads | Only their own leads |

Rules for everyone: the phone number is unique (`01711-000000` and `+8801711000000` are the same number, a second save answers 409); a lead moves New, Proposal sent, then Won or Lost, never backwards and never skipping; Lost needs a reason; a Won or Lost lead is closed and cannot be edited or moved (409); a lead with no status change for 7 days is marked Waiting.

---

# How to run it on your own computer

Pick **Option A (Docker)**. It needs no database or Node.js on your computer and is the easiest. Option B is for running the parts by hand.

## What to install first

| Tool | Needed for | Check it |
| --- | --- | --- |
| Git | Getting the code | `git --version` |
| Docker Desktop (it includes Docker Compose) | Option A | `docker --version` and `docker compose version`; Docker Desktop must be **running** |
| Node.js 22 or newer | Tests, lint, Option B | `node --version` |
| GNU Make (optional) | The short `make ...` commands | `make --version`. Windows usually does **not** have it; every `make` command below also has a plain command next to it |

## Option A: run everything with Docker

### Step 1. Get the code

The project lives on the `feature/crm-leads-pipeline` branch (the `main` branch only has an overview).

```bash
git clone https://github.com/mostafiz2025/fde-training-projects
cd fde-training-projects
git checkout feature/crm-leads-pipeline
```

### Step 2. Create your settings file

The file `.env` holds the settings. Create it from the example (the example already has working values for a local try):

```bash
# macOS, Linux, Git Bash
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env

# or, if you have make
make env
```

You do not have to change anything. `.env` is never committed to git.

### Step 3. Start the three services

```bash
docker compose up --build
# or: make up
```

The first start downloads images and builds the app, so it can take several minutes. Wait until the log stops moving and you see `Nest application successfully started`. Leave this terminal open (press `Ctrl+C` to stop). To run it in the background use `docker compose up --build -d` instead.

What happens by itself, in this order:
1. **db** (PostgreSQL 16) starts and must become healthy.
2. **api** (NestJS) starts, applies the database migrations (creates the tables), loads the demo data (see "Demo data" below) and starts the server.
3. **web** (Next.js) starts after the api is healthy.

### Step 4. Check that it works

Open a second terminal in the same folder:

```bash
docker compose ps
```

All three rows (`db`, `api`, `web`) should say `healthy`. Then open:

| What | Address |
| --- | --- |
| The web app | http://localhost:3000 |
| API health check | http://localhost:3001/health (answers `{"success":true,"data":{"status":"ok"}}`) |

If port 3000 or 3001 is busy on your computer, see "Problems and fixes" below.

### Step 5. Log in and try it

Open http://localhost:3000 and log in with a demo user (password for all of them: `Password@123`).

| Email | Role |
| --- | --- |
| owner@acmeblooms.test | Owner (sees all leads and the Users page) |
| karim@acmeblooms.test | Salesperson |
| sumi@acmeblooms.test | Salesperson |

A short walk through:
1. Log in as the **owner**. The Dashboard shows a count and a total taka amount for each status, a pipeline overview and recent activity.
2. Open **Leads**. Search by name or phone, and filter by status or source.
3. Click **New lead**. Save a lead with the phone `01711-000000`, choose a salesperson, then try saving the same phone as `+8801711000000`: you get an error because it is the same number.
4. Open the lead, edit the amount, then move it New, Proposal sent, then Lost (a reason is asked). After Lost the lead is closed.
5. Open **Pipeline** to see the four columns and the Move-to button.
6. Log out and log in as **karim**. Only Karim's leads show, and there is no Users page.

### Step 6. Stop it

```bash
docker compose down        # stops and removes the containers, keeps the database data
# or: make down

docker compose down -v     # also deletes the database data (a fresh start; the demo data is loaded again next time)
```

Useful while it runs: `docker compose ps` (health), `docker compose logs -f` or `make logs` (output of every service), `docker compose logs api` (one service).

## Demo data (seed)

With `SEED_ON_START=true` (the default in `.env.example`) the api loads demo data every time it starts:

- 3 users: the owner and two salespeople (table above), all with the password from `SEED_PASSWORD` (default `Password@123`).
- 6 sample leads (for example Rina, Tanvir, Mitu, Nasir, Farhana) in different statuses, so the dashboard and the pipeline are not empty.

It is safe to run again: each user is matched by email and each lead by phone, so nothing is duplicated, and an existing user keeps their current password.

| I want to... | Do this |
| --- | --- |
| Start with no demo data | Set `SEED_ON_START=false` in `.env`, delete the old data with `docker compose down -v`, then `docker compose up --build`. You then have an empty database and no user to log in with. |
| Run the seed again by hand | `docker compose exec api npx ts-node prisma/seed.ts` |
| Reset everything to the demo data | `docker compose down -v`, then `docker compose up --build` |
| Use another demo password | Change `SEED_PASSWORD` in `.env`, then `docker compose down -v` and `docker compose up --build` (a user that already exists keeps its old password, so the database must be reset to apply the new one) |

The demo accounts and passwords are fake and only for trying the project on your own computer.

## Settings in `.env`

| Name | What it does | Default in `.env.example` |
| --- | --- | --- |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Database login and name. `POSTGRES_PASSWORD` is required | `crm`, `change-me-db-password`, `crm` |
| `JWT_SECRET` | Secret used to sign login tokens. Required, the api will not start without it | `change-me-to-a-long-random-string` |
| `SEED_ON_START` | `true` loads the demo data when the api starts | `true` |
| `SEED_PASSWORD` | Password of the demo users | `Password@123` |
| `DB_PORT` | Port of the database on your computer (only for tools and Option B; the other services reach it inside Docker) | `5432` |
| `API_PORT` | Port of the api on your computer | `3001` |
| `WEB_PORT` | Port of the web app on your computer | `3000` |
| `NEXT_PUBLIC_API_URL` | Where the **browser** finds the api. It is fixed when the web image is built | `http://localhost:3001` |
| `DATABASE_URL` | Only for Option B (running the api outside Docker); its port must match `DB_PORT` | `postgresql://crm:...@localhost:5432/crm?schema=public` |

If you change `NEXT_PUBLIC_API_URL`, `API_PORT` or `WEB_PORT`, run `docker compose up --build` again. If you change `API_PORT`, change `NEXT_PUBLIC_API_URL` to the same port.

## Option B: run the parts by hand (for development)

Use this if you want to edit the code and see it change. You need Node.js 22 and Docker (for the database only).

```bash
# 1. Install the packages of both apps
npm --prefix backend ci
npm --prefix frontend ci
# (or: make install)

# 2. Start only the database
docker compose up -d db
# (needs .env first, see Step 2 above; or: make db)
```

The api reads its settings from your shell, not from the `.env` file, so set them in the terminal you will use for the api. Use the same values as `.env`:

```bash
# macOS, Linux, Git Bash
export DATABASE_URL="postgresql://crm:change-me-db-password@localhost:5432/crm?schema=public"
export JWT_SECRET="change-me-to-a-long-random-string"
export SEED_PASSWORD="Password@123"
```

```powershell
# Windows PowerShell
$env:DATABASE_URL="postgresql://crm:change-me-db-password@localhost:5432/crm?schema=public"
$env:JWT_SECRET="change-me-to-a-long-random-string"
$env:SEED_PASSWORD="Password@123"
```

Then, in that same terminal:

```bash
npm --prefix backend run prisma:migrate   # create the tables   (or: make migrate)
npm --prefix backend run prisma:seed      # load the demo data  (or: make seed)
npm --prefix backend run start:dev        # api on http://localhost:3001
```

In a second terminal, start the web app:

```bash
npm --prefix frontend run dev             # web on http://localhost:3000
```

The web app calls the api at `http://localhost:3001` by default. Log in with the same demo users. Stop with `Ctrl+C`, and stop the database with `docker compose down`.

## Run the tests and the linters

No database is needed for the tests.

```bash
npm --prefix backend ci && npm --prefix frontend ci   # once (or: make install)
npm --prefix backend test       # backend tests with coverage (Jest)
npm --prefix frontend test      # frontend tests with coverage (Vitest)
npm --prefix backend run lint   # backend lint
npm --prefix frontend run lint  # frontend lint (ESLint and stylelint)
npm --prefix backend run build  # check that the api builds
npm --prefix frontend run build # check that the web app builds
```

With make: `make test`, `make lint`, `make build` (run `make help` for every target).

Expected result: all tests pass (143 backend and 25 frontend tests at the last check) with coverage above 80%, and the linters print no errors.

## Problems and fixes

| What you see | Why | What to do |
| --- | --- | --- |
| `Set POSTGRES_PASSWORD in .env` or `Set JWT_SECRET in .env` | There is no `.env` file, or the value is empty | Do Step 2 (copy `.env.example` to `.env`) |
| `port is already allocated` or the app does not open | Another program uses port 3000, 3001 or 5432 | Change `WEB_PORT`, `API_PORT` or `DB_PORT` in `.env` (and `NEXT_PUBLIC_API_URL` to match the api port), then `docker compose up --build`. A PostgreSQL already installed on your computer often uses 5432: set `DB_PORT=5433` (and use port 5433 in `DATABASE_URL` for Option B) |
| `Cannot connect to the Docker daemon` | Docker Desktop is not running | Start Docker Desktop and wait until it says it is running |
| The page opens but shows `Cannot reach the server` | The api is stopped, or the browser uses a wrong api address | Run `docker compose ps`; if the api is not healthy read `docker compose logs api`. Check that `NEXT_PUBLIC_API_URL` matches `API_PORT`, then `docker compose up --build` |
| `docker compose up` stops after the api fails | A migration or the seed failed, and the api stops on purpose | Read the reason with `docker compose logs api`. For a broken old database run `docker compose down -v` and start again |
| Login says `Invalid email or password` | Wrong password, or the seed did not run | Use `Password@123` (or your `SEED_PASSWORD`). Check `SEED_ON_START=true`, then `docker compose down -v` and `docker compose up --build` |
| `make` is not recognized (Windows) | GNU Make is not installed | Use the plain commands shown next to every `make` command |
| I changed `.env` but nothing changed | Docker keeps the old values | Run `docker compose up --build` again (add `down -v` to also reset the database) |
| A service stopped by itself | No service restarts automatically | Run `docker compose up` again |

## Notes for local use

The placeholder secrets in `.env.example`, the demo password and the database port 5432 (open on all interfaces of your computer) are only for trying the project on your own computer. Change them before using the stack anywhere else.

## API description

`docs/openapi.yaml` lists every endpoint (login, users, leads, lead edits, status changes, history, dashboard stats and activity, health). Every answer has one shape: `{ "success": true, "data": ... }` or `{ "success": false, "error": { "statusCode": 400, "message": "..." } }`. To call the api by hand, `POST /auth/login` with an email and password, then send the returned token as `Authorization: Bearer <token>`.

## Where things are

| Path | What |
| --- | --- |
| `backend/` | NestJS api: modules, Prisma schema, migrations and the seed (`backend/prisma/`) |
| `frontend/` | Next.js web app: pages in `app/`, `components/`, helpers in `lib/` |
| `docker-compose.yml` | The three services (db, api, web) with health checks |
| `.env.example` | The list of settings with fake values |
| `Makefile` | Short commands (install, test, lint, build, up, down, logs, db, migrate, seed) |
| `docs/openapi.yaml` | API description |
| `aidlc-docs/inception/` | Requirements, user stories, architecture and the database diagram |
| `aidlc/` | The AI-DLC record: every stage, its questions and answers, reviews and test results |
| `SUBMISSION.md` | What was built, how it was checked, known gaps |
