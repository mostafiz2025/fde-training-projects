# FDE Training Projects

Projects built during Forward Deployed Engineer (FDE) training. Each project lives on its own feature branch. `main` holds only this overview, so open the branch you want and read the README there.

| Branch | Project | Module | Status |
|---|---|---|---|
| [`feature/hr-leave-management`](https://github.com/mostafiz2025/fde-training-projects/tree/feature/hr-leave-management) | Acme Textiles Leave Management (project-1) | HR | Done |
| [`feature/crm-leads-pipeline`](https://github.com/mostafiz2025/fde-training-projects/tree/feature/crm-leads-pipeline) | Acme Blooms Leads and Pipeline CRM (project-2) | Sales / CRM | Done |

## HR: Leave Management

Leave requests for a garment factory, replacing paper slips and a balance spreadsheet. Employees apply, line managers and the HR officer decide, and an approved request gives a PDF letter.

- Branch: `feature/hr-leave-management`
- Built with: NestJS, Prisma, PostgreSQL, Next.js, Playwright, Docker Compose

## Sales: Leads and Pipeline CRM

A small CRM for a flower shop. Enquiries from phone, Facebook and the website are saved as leads, moved through New, Proposal sent, then Won or Lost, and each salesperson sees only their own leads while the owner sees all.

- Branch: `feature/crm-leads-pipeline`
- Built with: NestJS, Prisma, PostgreSQL, Next.js, Docker Compose

## How to use this repository

Each branch is a complete project with its own setup, usage and test instructions in its own `README.md`.

```sh
git clone https://github.com/mostafiz2025/fde-training-projects
cd fde-training-projects
git checkout feature/hr-leave-management
```

New projects get a new `feature/<name>` branch, and a row in the table above.
