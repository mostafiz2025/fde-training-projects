# Acme Blooms CRM: Leads and Pipeline

[![Node.js](https://img.shields.io/badge/node-%3E%3D22-brightgreen.svg)](https://nodejs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-11-red.svg)](https://nestjs.com/)
[![Next.js](https://img.shields.io/badge/Next.js-15-black.svg)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue.svg)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791.svg)](https://www.postgresql.org/)

**Acme Blooms CRM** is a small CRM for a flower shop. Customers ask about wedding and event flowers by phone, Facebook or the website. Every enquiry (a *lead*) is saved in one place with one salesperson in charge, and the owner can see how much money is coming.

> Make sure no enquiry is lost, no customer is saved twice, and the owner always knows what is in the pipeline.

| | |
| --- | --- |
| **Status** | Complete: all features built and checked (see [SUBMISSION.md](SUBMISSION.md)) |
| **Stack** | NestJS 11 · Next.js 15 · React 19 · TypeScript · PostgreSQL 16 · Prisma 6 |
| **Runs with** | Docker Compose (one command), or by hand with Node.js 22 |
| **Branch** | The code lives on `feature/crm-leads-pipeline`. The `main` branch only has an overview |

---

## Table of contents

- [Why this CRM](#why-this-crm)
- [Features](#features)
- [Who can do what](#who-can-do-what)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Setup](#setup)
- [Run it in VS Code](#run-it-in-vs-code)
- [Usage](#usage)
- [Step by step guide (Docker)](#step-by-step-guide-docker)
- [Demo data (seed)](#demo-data-seed)
- [Configuration](#configuration)
- [Run it by hand (for development)](#run-it-by-hand-for-development)
- [Project structure](#project-structure)
- [Domain workflow](#domain-workflow)
- [Scripts](#scripts)
- [Test](#test)
- [API](#api)
- [Deployment](#deployment)
- [Security](#security)
- [Documentation](#documentation)
- [Contributing](#contributing)
- [Troubleshooting](#troubleshooting)

---

## Why this CRM

Small shops keep leads in phone notes, chat threads and paper. The same customer gets called twice, nobody knows who owns an enquiry, and the owner cannot say how much money is still open.

This project puts that into one small system for **one shop**: every lead has one owner-in-charge, one unique phone number, one status, and a history of everything that changed.

---

## Features

| Area | What it does |
| --- | --- |
| **Record** | Save a lead with name, phone, source (Phone, Facebook, Website), a note and an expected amount in taka |
| **No duplicates** | The same phone cannot be saved twice, however it is typed (`01711-000000` and `+8801711000000` are the same number) |
| **Pipeline** | A lead moves New, Proposal sent, then Won or Lost. Lost needs a reason. Won and Lost are closed and never move again |
| **Edit** | A salesperson corrects their own open leads; the owner edits any open lead and can reassign it. Status is never changed by an edit, and every edit is kept (field, old value, new value, who, when) |
| **Search** | Find leads by name or phone, newest first, with filters for status and source |
| **Access control** | Each lead has one salesperson. A salesperson sees only their own leads; the owner sees all |
| **Waiting** | Open leads with no status change for 7 days are marked Waiting (editing details does not reset it) |
| **Dashboard** | Count and exact total amount per status, pipeline overview, recent activity, recent leads |
| **History** | Every status change is kept with who made it and when |
| **Screens** | Sidebar with Dashboard, Leads, Pipeline (four columns with a Move to action) and Users (owner only) |

Not in scope: reminders, teams, quotations, emails, file uploads.

---

## Who can do what

| | Owner | Salesperson |
| --- | --- | --- |
| See leads | All leads | Only their own (another person's lead answers 404) |
| Create a lead | Yes, and must choose the salesperson in charge | Yes, always assigned to themselves |
| Edit an open lead | Any open lead, and can reassign it | Only their own open leads, cannot reassign |
| Move the status | Yes | Only their own leads |
| Users page | Yes | No (403, and the menu entry is hidden) |
| Dashboard numbers | All leads | Only their own leads |

Rules for everyone: the phone number is unique (a second save answers 409); a lead moves New, Proposal sent, then Won or Lost, never backwards and never skipping; Lost needs a reason; a Won or Lost lead cannot be edited or moved (409).

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Runtime | Node.js 22 or newer |
| Language | TypeScript (strict mode in both apps) |
| Backend | NestJS 11 (REST, JWT login, role checks), class-validator |
| Frontend | Next.js 15 (App Router), React 19, Tailwind CSS 4, lucide-react icons |
| Database | PostgreSQL 16 with Prisma 6 (migrations and seed) |
| Auth | Email and password, bcrypt (cost 10), JWT valid for 8 hours |
| Money | Prisma `Decimal` stored exactly, sent to the browser as a string, never floating point |
| Backend tests | Jest |
| Frontend tests | Vitest |
| Lint and format | ESLint, Prettier, stylelint (CSS) |
| Packaging | Docker Compose with a health check on every service |
| Package manager | npm |

---

## Architecture

Two apps and one database, started together by Docker Compose.

```text
Browser ──► web (Next.js, port 3000) ──► api (NestJS, port 3001) ──► db (PostgreSQL 16)
```

```text
backend/src/
├── auth/            # login, JWT
├── users/           # users list (owner only)
├── leads/           # create, list, search, edit, status change, business rules
├── lead-history/    # status history and edit history
├── dashboard/       # per-status counts, exact totals, recent activity
├── prisma/          # database access
└── common/          # phone normalizer, guards, response shape, error filter
```

**Design rules**

- **One phone function.** Phone numbers are normalized in one shared function (`backend/src/common/phone.ts`) to `+8801XXXXXXXXX`; the database has a unique index on it.
- **Status change and history are one transaction.** A status update and its history row are saved together or not at all.
- **Roles are checked in the api**, not only in the UI. A salesperson asking for another person's lead gets 404.
- **One answer shape.** Success is `{ "success": true, "data": ... }`, failure is `{ "success": false, "error": { "statusCode": 422, "message": "..." } }`. A request with bad input answers 422 and names the bad fields; other failures use 401, 403, 404 or 409. Every rejected request is logged with its status code and message (never the request body).
- **Secrets come from the environment.** The api refuses to start without `JWT_SECRET`.

---

## Prerequisites

| Tool | Needed for | Check it |
| --- | --- | --- |
| Git | Getting the code | `git --version` |
| Docker Desktop (includes Docker Compose) | Setup | `docker --version` and `docker compose version`. Docker Desktop must be **running** |
| Node.js 22 or newer | Tests, lint, running by hand | `node --version` |
| GNU Make (optional) | The short `make ...` commands | `make --version`. Windows usually does **not** have it; every `make` command below also has a plain command |

---

## Setup

```bash
# 1. Clone and switch to the project branch
git clone https://github.com/mostafiz2025/fde-training-projects
cd fde-training-projects
git checkout feature/crm-leads-pipeline

# 2. Settings (the example values work for a local try)
cp .env.example .env            # Windows PowerShell: Copy-Item .env.example .env

# 3. Start database, api and web (migrations and demo data run by themselves)
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000). No database or Node.js is needed on your computer for this; only Docker Desktop, running.

### Local sign-in accounts

Created by the demo data (seed) when the api starts. Password for all: **`Password@123`**

| Email | Role |
| --- | --- |
| `owner@acmeblooms.test` | Owner (sees all leads and the Users page) |
| `karim@acmeblooms.test` | Salesperson |
| `sumi@acmeblooms.test` | Salesperson |

### Local services

| Service | Purpose | URL / port |
| --- | --- | --- |
| web | Next.js app | [http://localhost:3000](http://localhost:3000) |
| api | NestJS REST api | [http://localhost:3001](http://localhost:3001) (health: `/health`) |
| db | PostgreSQL 16 | `localhost:5432` (change with `DB_PORT` in `.env`) |

> `docker compose down` keeps the data. `docker compose down -v` deletes it.
> If 5432 is busy on your computer (another PostgreSQL), set `DB_PORT=5433` in `.env`.

---

## Run it in VS Code

This is the easiest way to open the project, run it and see the output.

**1. Install the tools.** [VS Code](https://code.visualstudio.com/), [Git](https://git-scm.com/), [Docker Desktop](https://www.docker.com/products/docker-desktop/) (start it and wait until it says it is running) and, only if you want to run the parts by hand, [Node.js 22](https://nodejs.org/).

**2. Get the code into VS Code.**
- Press `Ctrl+Shift+P`, type `Git: Clone`, paste `https://github.com/mostafiz2025/fde-training-projects`, choose a folder, then click **Open** when VS Code asks.
- Or clone in a terminal (see Setup) and use **File > Open Folder** to open the `fde-training-projects` folder.

**3. Switch to the project branch.** Click the branch name at the bottom left of VS Code (it says `main`) and pick `origin/feature/crm-leads-pipeline` from the list. Or press `Ctrl+Shift+P`, type `Git: Checkout to...` and pick the same branch. Or in the terminal: `git checkout feature/crm-leads-pipeline`. The files `backend/`, `frontend/` and `docker-compose.yml` appear in the Explorer only on this branch.

**4. Open a terminal inside VS Code.** Menu **Terminal > New Terminal**. The shortcut `` Ctrl+` `` shows or hides the terminal panel, and `` Ctrl+Shift+` `` opens one more terminal. It opens in the project folder. Use **PowerShell** or **Git Bash** on Windows (the dropdown next to the `+` changes it).

**5. Create the settings file, then start everything.** In that terminal:

```bash
cp .env.example .env            # PowerShell: Copy-Item .env.example .env
docker compose up --build
```

Wait for `Nest application successfully started`. Then open [http://localhost:3000](http://localhost:3000) and log in with `owner@acmeblooms.test` and `Password@123`. (Hold `Ctrl` and click the link in the terminal to open it in your browser.)

**6. Stop it.** Click in the terminal and press `Ctrl+C`, then run `docker compose down`.

### Run and edit the code from VS Code (no Docker for the app)

Use this to change the code and see it update. The database still runs in Docker.

1. In the first terminal: `docker compose up -d db`
2. Set the api settings in that terminal (see [Run it by hand](#run-it-by-hand-for-development) for the exact lines), then run:

   ```bash
   npm --prefix backend ci
   npm --prefix frontend ci
   npm --prefix backend run prisma:migrate
   npm --prefix backend run prisma:seed
   npm --prefix backend run start:dev
   ```

3. Click the **split terminal** icon (or `+`) to open a second terminal, then run `npm --prefix frontend run dev`.
4. Open [http://localhost:3000](http://localhost:3000). The api runs in terminal 1 and the web app in terminal 2; `Ctrl+C` stops each one.

**Useful VS Code extensions** (optional): ESLint, Prettier, Prisma, Docker. VS Code will not install anything by itself.

**Check the tests from VS Code:** in a terminal run `npm --prefix backend test` and `npm --prefix frontend test` (or `make test` if you have make).

---

## Usage

Start, use and stop the app (commands run in the project folder, after Setup):

```bash
docker compose up -d --wait       # start database, api and web in the background (or: make up for the foreground)
docker compose ps                 # all three should say healthy
docker compose logs -f api        # watch the api output (Ctrl+C leaves the logs, the app keeps running)
docker compose down               # stop, keep the data (add -v to delete the data too)
```

1. Open [http://localhost:3000](http://localhost:3000) and log in as `owner@acmeblooms.test` or `karim@acmeblooms.test` (password `Password@123`).
2. **Leads:** type a name or phone, press **Search**, filter by status or source (20 leads per page, with Previous and Next), click **Add New Lead**.
3. **A lead:** open it to edit details, see its status history and edit history, and move it New, Proposal sent, then Won or Lost (Lost asks for a reason).
4. **Pipeline:** four columns with a **Move to** button on every open lead.
5. **Dashboard:** count and total amount per status, recent activity and recent leads.
6. **Users** (owner only): the list of people who can log in.

The api is at [http://localhost:3001](http://localhost:3001); every endpoint is listed in [API](#api).

---

## Step by step guide (Docker)

The same Docker start as Setup, with the reason and the check for every step.

### 1. Get the code

```bash
git clone https://github.com/mostafiz2025/fde-training-projects
cd fde-training-projects
git checkout feature/crm-leads-pipeline
```

### 2. Create the settings file

`.env` holds the settings. The example file already has working values for a local try, so you do not have to change anything. `.env` is never committed to git.

```bash
# macOS, Linux, Git Bash
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env

# or, with make
make env
```

### 3. Start the three services

```bash
docker compose up --build
# or: make up
```

The first start downloads images and builds the app, so it can take several minutes. Wait for `Nest application successfully started`. Leave the terminal open (`Ctrl+C` stops it), or add `-d` to run in the background.

What happens by itself, in order:

1. **db** (PostgreSQL 16) starts and must become healthy.
2. **api** (NestJS) starts, applies the database migrations (creates the tables), loads the [demo data](#demo-data-seed) and starts the server.
3. **web** (Next.js) starts after the api is healthy.

### 4. Check that it works

In a second terminal in the same folder:

```bash
docker compose ps
```

`db`, `api` and `web` should all say `healthy`. Then open:

| What | Address |
| --- | --- |
| Web app | [http://localhost:3000](http://localhost:3000) |
| API health check | [http://localhost:3001/health](http://localhost:3001/health) (answers `{"success":true,"data":{"status":"ok"}}`) |

### 5. Log in and try it

Log in with a demo user. The password for all of them is `Password@123`.

| Email | Role |
| --- | --- |
| `owner@acmeblooms.test` | Owner (sees all leads and the Users page) |
| `karim@acmeblooms.test` | Salesperson |
| `sumi@acmeblooms.test` | Salesperson |

A short walk through:

1. Log in as the **owner**. The Dashboard shows a count and a total taka amount per status, a pipeline overview and recent activity.
2. Open **Leads**. Type a name or phone and press the **Search** button (typing alone does not filter), and use the status and source filters.
3. Click **New lead**. Save a lead with the phone `01712-345678` and choose a salesperson. Then try the phone `+8801712345678`: it is rejected because it is the same number. (Do not use `01711-000000`: that is the demo lead Rina.)
4. Open the lead, edit the amount, then move it New, Proposal sent, then Lost (a reason is asked). After Lost the lead is closed.
5. Open **Pipeline** to see the four columns and the Move to button.
6. Log out and log in as **karim**. Only Karim's leads show, and there is no Users page.

### 6. Stop it

```bash
docker compose down        # stops the containers, keeps the database data (or: make down)
docker compose down -v     # also deletes the database data (fresh start)
```

Useful while it runs: `docker compose ps` (health), `docker compose logs -f` or `make logs` (all output), `docker compose logs api` (one service).

---

## Demo data (seed)

With `SEED_ON_START=true` (the default in `.env.example`) the api loads demo data every time it starts:

- **3 users:** the owner and two salespeople (table above), all with the password from `SEED_PASSWORD` (default `Password@123`).
- **5 sample leads** (Rina, Tanvir, Mitu, Nasir, Farhana) in different statuses, so the dashboard and pipeline are not empty.

It is safe to run again: users are matched by email and leads by phone, so nothing is duplicated, and an existing user keeps their current password.

| I want to... | Do this |
| --- | --- |
| Start with no demo data | Set `SEED_ON_START=false` in `.env`, run `docker compose down -v`, then `docker compose up --build`. The database is empty and has no user to log in with |
| Run the seed again by hand | `docker compose exec api npx ts-node prisma/seed.ts` |
| Reset everything to the demo data | `docker compose down -v`, then `docker compose up --build` |
| Use another demo password | Change `SEED_PASSWORD` in `.env`, then `docker compose down -v` and `docker compose up --build` (an existing user keeps the old password, so the database must be reset) |

The demo accounts and passwords are fake and only for trying the project on your own computer.

---

## Configuration

Copy [`.env.example`](.env.example) to `.env`. Key settings:

| Name | What it does | Default in `.env.example` |
| --- | --- | --- |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Database login and name. `POSTGRES_PASSWORD` is required | `crm`, `change-me-db-password`, `crm` |
| `JWT_SECRET` | Secret that signs login tokens. Required: the api will not start without it | `change-me-to-a-long-random-string` |
| `SEED_ON_START` | `true` loads the demo data when the api starts | `true` |
| `SEED_PASSWORD` | Password of the demo users | `Password@123` |
| `DB_PORT` | Database port on your computer (only for tools and running by hand; the other services reach it inside Docker) | `5432` |
| `API_PORT` | Api port on your computer | `3001` |
| `WEB_PORT` | Web app port on your computer | `3000` |
| `NEXT_PUBLIC_API_URL` | Where the **browser** finds the api. It is fixed when the web image is built | `http://localhost:3001` |
| `DATABASE_URL` | Only for running the api by hand; its port must match `DB_PORT` | `postgresql://crm:...@localhost:5432/crm?schema=public` |

If you change `NEXT_PUBLIC_API_URL`, `API_PORT` or `WEB_PORT`, run `docker compose up --build` again. If you change `API_PORT`, set `NEXT_PUBLIC_API_URL` to the same port.

Never commit `.env` or real secrets. Only `.env.example` with fake placeholder values is committed.

---

## Run it by hand (for development)

Use this to edit the code and see it change. You need Node.js 22 and Docker (for the database only).

```bash
# 1. Install the packages of both apps
npm --prefix backend ci
npm --prefix frontend ci
# (or: make install)

# 2. Start only the database (needs .env, see step 2 above)
docker compose up -d db
# (or: make db)
```

The api reads its settings from your shell, not from the `.env` file. Set them in the terminal you will use for the api, with the same values as `.env`:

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

In a second terminal:

```bash
npm --prefix frontend run dev             # web on http://localhost:3000
```

Log in with the same demo users. Stop with `Ctrl+C`, and stop the database with `docker compose down`.

---

## Project structure

```text
fde-training-projects/
├── backend/                 # NestJS api
│   ├── src/                 # auth, users, leads, lead-history, dashboard, prisma, common
│   ├── prisma/              # schema.prisma, migrations, seed.ts
│   └── Dockerfile
├── frontend/                # Next.js web app
│   ├── app/                 # pages: login, dashboard, leads, pipeline, users
│   ├── components/          # Shell (sidebar), StatusBadge
│   ├── lib/                 # api client, lead helpers, types (with tests)
│   └── Dockerfile
├── e2e/                     # browser tests (Playwright)
├── docs/openapi.yaml        # API description
├── docker-compose.yml       # db + api + web with health checks
├── .env.example             # settings with fake values
├── Makefile                 # short commands
├── aidlc-docs/inception/    # requirements, user stories, architecture, database diagram
├── aidlc/                   # AI-DLC record: stages, questions and answers, reviews, test results
├── SUBMISSION.md            # what was built, how it was checked, known gaps
└── README.md
```

---

## Domain workflow

```text
New → Proposal sent → Won
                    → Lost (a reason is required)
```

- Moves go forward one step at a time. Back moves and skipping are refused.
- Won and Lost are closed: no edit and no move (409).
- The status change and its history row are saved in one transaction.
- A lead whose status has not changed for 7 days (counted from the last status change) is shown as Waiting.

---

## Scripts

### With make

| Command | Description |
| --- | --- |
| `make install` | Install backend and frontend packages |
| `make env` | Create `.env` from `.env.example` if it does not exist |
| `make up` / `make down` | Start or stop the database, api and web with Docker Compose |
| `make logs` | Follow the output of every service |
| `make db` | Start only the database |
| `make migrate` | Apply database migrations (needs `DATABASE_URL`) |
| `make seed` | Load the demo users and leads (needs `DATABASE_URL`) |
| `make test` | Backend and frontend tests with coverage (no database needed) |
| `make e2e` | Browser tests with Playwright (starts the Docker stack when it is not running) |
| `make lint` / `make lint-fix` | Run, or auto-fix, ESLint and stylelint |
| `make build` | Build both apps |

### npm scripts

| App | Command | Description |
| --- | --- | --- |
| backend | `npm --prefix backend test` | Jest with coverage |
| backend | `npm --prefix backend run lint` | ESLint |
| backend | `npm --prefix backend run build` | Compile the api |
| backend | `npm --prefix backend run start:dev` | Run the api |
| backend | `npm --prefix backend run prisma:migrate` | Apply migrations |
| backend | `npm --prefix backend run prisma:seed` | Load demo data |
| frontend | `npm --prefix frontend test` | Vitest with coverage |
| frontend | `npm --prefix frontend run lint` | ESLint and stylelint |
| frontend | `npm --prefix frontend run build` | Production build |
| frontend | `npm --prefix frontend run dev` | Run the web app |
| e2e | `npm --prefix e2e test` | Browser tests (Playwright) |

---

## Test

No database is needed for the tests.

```bash
make install     # once
make test        # backend and frontend, with coverage
make lint        # ESLint and stylelint
make build       # both apps compile
```

### Browser tests

`e2e/` holds real-browser tests (Playwright, Chromium) that log in, create leads, move them through the pipeline and check the phone layout. They need the app to be running; when nothing answers on the web address, Playwright starts the Docker stack itself.

```bash
make install     # also downloads the Chromium browser
make e2e         # or: npm --prefix e2e test
```

- If your web port is not 3000, set it first, for example `E2E_BASE_URL=http://localhost:3100 make e2e`. To use the Google Chrome you already have instead of downloading Chromium, also set `E2E_CHANNEL=chrome`.
- The tests add a few leads to the database each time. `docker compose down -v` followed by `docker compose up --build` gives a fresh demo database.

Without make:

```bash
npm --prefix backend ci && npm --prefix frontend ci
npm --prefix backend test
npm --prefix frontend test
```

- Tests are named after business-rule cases, for example "rejects a duplicate phone after normalization" and "requires a reason when moving to Lost".
- Coverage floor is 80% (70% for branches); the last check was above it (backend 100% statements, frontend `lib/` 98.2%).
- The backend has two kinds of tests: unit tests next to the code, and API tests in `backend/test/api/` that call every endpoint over HTTP with a good and a bad request and check the status code and the body.
- At the last check: 211 backend tests, 26 frontend tests and 11 browser tests passed, and lint and build printed no errors.
- Jest is used for the backend, Vitest for the frontend. Frontend coverage is measured on `lib/` (the logic), not on the page components.

---

## API

The full description is in [`docs/openapi.yaml`](docs/openapi.yaml).

| Method and path | What it does |
| --- | --- |
| `GET /health` | Health check |
| `POST /auth/login` | Log in with email and password, returns a token |
| `GET /users` | List users (owner only) |
| `POST /leads` | Create a lead |
| `GET /leads` | One page of leads, newest first; optional `search` (name or phone), `status`, `source`, `page` (from 1) and `pageSize` (1 to 100, default 20); the answer carries `meta` with `page`, `pageSize`, `total` and `totalPages` |
| `GET /leads/{id}` | One lead |
| `PATCH /leads/{id}` | Edit an open lead |
| `GET /leads/{id}/edits` | Edit history of a lead |
| `PATCH /leads/{id}/status` | Move the status |
| `GET /leads/{id}/history` | Status history of a lead |
| `GET /dashboard/stats` | Count and exact total per status |
| `GET /dashboard/activity` | Recent activity |

To call the api by hand: `POST /auth/login` with an email and password, then send the returned token as `Authorization: Bearer YOUR_TOKEN`.

---

## Deployment

Local Docker Compose is the only environment. There is no CI workflow and no cloud deployment step.

- `docker compose up` starts db, api and web, each with a health check.
- Settings come from environment variables; only `.env.example` is committed.
- Database migrations and the demo data run when the api starts.
- No service restarts by itself; run `docker compose up` again if one stops.

---

## Security

| Concern | Approach |
| --- | --- |
| Passwords | bcrypt with cost 10; plain passwords are never stored |
| Login | JWT valid for 8 hours; an expired or rejected token sends the person back to the login page |
| Roles | Checked in the api on every request; owner-only routes answer 403 to a salesperson |
| Data access | A salesperson can only read and change their own leads (404 for anyone else's) |
| Input | Every request body is validated; unknown fields are refused |
| Secrets | Read from the environment; the api will not start without `JWT_SECRET`; no real secret is in git |
| Logs | Every rejected request logs its status code and message, never the request body or a password |

The placeholder secrets in `.env.example`, the demo password and the database port (open on all interfaces of your computer) are only for trying the project on your own computer. Change them before using the stack anywhere else.

---

## Documentation

| Document | Path |
| --- | --- |
| API description | [`docs/openapi.yaml`](docs/openapi.yaml) |
| Requirements and user stories | [`aidlc-docs/inception/requirements/`](aidlc-docs/inception/requirements/) |
| Architecture and database diagram | [`aidlc-docs/inception/application-design/`](aidlc-docs/inception/application-design/) (pictures: [`architecture.png`](aidlc-docs/inception/application-design/architecture.png), [`erd.png`](aidlc-docs/inception/application-design/erd.png)) |
| What was built and how it was checked | [`SUBMISSION.md`](SUBMISSION.md) |
| AI-DLC record (every stage, reviews, test results) | [`aidlc/`](aidlc/) |

---

## Contributing

1. Work on a short-lived `feature/short-name` branch; changes reach `main` through a pull request.
2. Keep commits small with a type prefix: `feat:`, `fix:`, `docs:`, `test:`, `chore:`.
3. Keep business rules in the backend services, and keep phone handling in the one shared function.
4. Never commit secrets or a real `.env`.
5. Before a pull request, run:

```bash
make test && make lint && make build
```

---

## Troubleshooting

| What you see | Why | What to do |
| --- | --- | --- |
| `Set POSTGRES_PASSWORD in .env` or `Set JWT_SECRET in .env` | There is no `.env` file, or the value is empty | Copy `.env.example` to `.env` (step 2) |
| `port is already allocated`, or the app does not open | Another program uses port 3000, 3001 or 5432 | Change `WEB_PORT`, `API_PORT` or `DB_PORT` in `.env` (and `NEXT_PUBLIC_API_URL` to match the api port), then `docker compose up --build`. A PostgreSQL already installed on your computer often uses 5432: set `DB_PORT=5433` (and port 5433 in `DATABASE_URL` when running by hand) |
| `EADDRINUSE ... :::3000` when you run the web app by hand | Another program already uses port 3000 | Start it on a free port: `npm --prefix frontend run dev -- -p 3300`, then open http://localhost:3300 (the api allows any web address by default) |
| `Cannot connect to the Docker daemon` | Docker Desktop is not running | Start Docker Desktop and wait until it says it is running |
| The page opens but shows `Cannot reach the server` | The api is stopped, or the browser uses a wrong api address | `docker compose ps`; if the api is not healthy, read `docker compose logs api`. Check that `NEXT_PUBLIC_API_URL` matches `API_PORT`, then `docker compose up --build` |
| `docker compose up` stops after the api fails | A migration or the seed failed, and the api stops on purpose | Read the reason with `docker compose logs api`. For a broken old database run `docker compose down -v` and start again |
| Login says `Invalid email or password` | Wrong password, or the seed did not run | Use `Password@123` (or your `SEED_PASSWORD`). Check `SEED_ON_START=true`, then `docker compose down -v` and `docker compose up --build` |
| `make` is not recognized (Windows) | GNU Make is not installed | Use the plain commands shown next to every `make` command |
| I changed `.env` but nothing changed | Docker keeps the old values | Run `docker compose up --build` again (add `down -v` to also reset the database) |
| A service stopped by itself | No service restarts automatically | Run `docker compose up` again |

