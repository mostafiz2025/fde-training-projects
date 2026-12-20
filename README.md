# FDE Training Projects

Projects built during Forward Deployed Engineer (FDE) training. Each project lives on its own feature branch. `main` holds only this overview, so open the branch you want and read the README there.

| Branch | Project | Module | Status |
|---|---|---|---|
| [`feature/hr-leave-management`](https://github.com/mostafiz2025/fde-training-projects/tree/feature/hr-leave-management) | Acme Textiles Leave Management (project-1) | HR | Done |
| [`feature/week-2-crm`](https://github.com/mostafiz2025/fde-training-projects/tree/feature/week-2-crm) | Acme Blooms CRM: Leads and Pipeline (project-1) | CRM | In progress |

## HR: Leave Management

Leave requests for a garment factory, replacing paper slips and a balance spreadsheet. Employees apply, line managers and the HR officer decide, and an approved request gives a PDF letter.

- Branch: `feature/hr-leave-management`
- Built with: NestJS, Prisma, PostgreSQL, Next.js, Playwright, Docker Compose

## CRM: Leads and Pipeline

A small CRM for a flower shop: every enquiry in one place with one salesperson in charge, a pipeline from New to Won or Lost, and the amount of money coming.

- Branch: `feature/week-2-crm`

## How to use this repository

Each branch is a complete project with its own setup, usage and test instructions in its own `README.md`.

```sh
git clone https://github.com/mostafiz2025/fde-training-projects
cd fde-training-projects
git checkout feature/hr-leave-management   # or feature/week-2-crm
```

New projects get a new `feature/<name>` branch, and a row in the table above.
