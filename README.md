# FDE Training Projects

Projects built during Forward Deployed Engineer (FDE) training. Each project lives on its own feature branch and is a complete, runnable application with its own README. `main` holds only this overview, so pick a project below and open its branch.

## Table of contents

- [Projects at a glance](#projects-at-a-glance)
- [Sales: Leads and Pipeline CRM](#sales-leads-and-pipeline-crm)
- [HR: Leave Management](#hr-leave-management)
- [How to use this repository](#how-to-use-this-repository)
- [Adding a project](#adding-a-project)

## Projects at a glance

| Branch | Project | Module | Status |
|---|---|---|---|
| [`feature/hr-leave-management`](https://github.com/mostafiz2025/fde-training-projects/tree/feature/hr-leave-management) | Acme Textiles Leave Management (project-1) | HR | Done |
| [`feature/crm-leads-pipeline`](https://github.com/mostafiz2025/fde-training-projects/tree/feature/crm-leads-pipeline) | Acme Blooms Leads and Pipeline CRM (project-2) | Sales / CRM | Done |

---

## Sales: Leads and Pipeline CRM

**Branch:** [`feature/crm-leads-pipeline`](https://github.com/mostafiz2025/fde-training-projects/tree/feature/crm-leads-pipeline)

A small CRM for a flower shop. Enquiries from phone, Facebook and the website are saved as leads and moved through **New, Proposal sent, then Won or Lost**. Each salesperson sees only their own leads, and the owner sees all of them.

### What it does

- **Record a lead** with customer name, phone, source, expected amount and a note. The owner picks the salesperson in charge.
- **No duplicate customers:** a phone number is cleaned to one format (`+8801XXXXXXXXX`), so `01711-000000` and `+880 1711 000000` are the same person and the second one is refused.
- **Pipeline rules:** a lead moves one step at a time; Lost needs a reason; Won and Lost leads are closed and cannot be changed.
- **Waiting flag:** an open lead with no status change for 7 days or more is marked Waiting.
- **Search and filter** by name, phone, status and source, with a paged list (20 per page).
- **Dashboard:** number of leads and exact total amount per status, plus recent activity.
- **History:** every status change and every edit is kept with who did it and when.
- **Roles:** the owner sees everything and manages users; a salesperson gets a 404 for anyone else's lead.

### Built with

| Part | Technology |
|---|---|
| API | NestJS 11, Prisma 6, PostgreSQL 16, JWT login, bcrypt passwords |
| Web | Next.js 15, React 19, TypeScript, Tailwind CSS |
| Tests | Jest (unit and API tests), Vitest, Playwright (real-browser tests) |
| Run | Docker Compose (database, api and web, each with a health check), GNU Make |

### What is in the branch

- A step-by-step README with setup, VS Code steps, usage, configuration, API table and troubleshooting.
- `docs/openapi.yaml`, the REST API description.
- `aidlc-docs/`: requirements, personas, user stories, architecture and database diagram (with pictures), and Excel copies of each document.
- `aidlc/` and `_bmad/`: the AI-DLC and BMAD records of how the work was planned and built.
- `SUBMISSION.md`: what was built, how it was checked, and the known gaps.

### Quick start

```sh
git clone https://github.com/mostafiz2025/fde-training-projects
cd fde-training-projects
git checkout feature/crm-leads-pipeline
cp .env.example .env        # then set the two secrets, see the branch README
docker compose up --build   # web on http://localhost:3000, api on http://localhost:3001
```

Log in as `owner@acmeblooms.test` or `karim@acmeblooms.test` with the demo password from the branch README. Tests run without a database: `make install && make test`.

---

## HR: Leave Management

**Branch:** [`feature/hr-leave-management`](https://github.com/mostafiz2025/fde-training-projects/tree/feature/hr-leave-management)

Leave requests for a garment factory, replacing paper slips and a balance spreadsheet. Employees apply, line managers and the HR officer decide, and an approved request gives a PDF letter.

**Built with:** NestJS, Prisma, PostgreSQL, Next.js, Playwright, Docker Compose.

### Quick start

```sh
git clone https://github.com/mostafiz2025/fde-training-projects
cd fde-training-projects
git checkout feature/hr-leave-management
```

Then follow the Setup section of that branch's `README.md`.

---

## How to use this repository

Each branch is a complete project with its own setup, usage and test instructions in its own `README.md`. To work on a project, check out its branch:

```sh
git clone https://github.com/mostafiz2025/fde-training-projects
cd fde-training-projects
git branch -a                          # list the project branches
git checkout feature/crm-leads-pipeline   # or feature/hr-leave-management
```

If a port is already in use on your computer (for example when you run both projects), stop the other one first or change the port in `.env`.

## Adding a project

New projects get a new `feature/<name>` branch, and a row in the table above. `main` stays an overview only: no project code is merged into it.
