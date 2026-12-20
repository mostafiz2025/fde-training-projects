# Units of Work: Acme Blooms CRM

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` (FR1 to FR17 and NFR1 to NFR10), traced through the stories. [scope]
- `components.md` and `decisions.md` (Domain Design); `stories.md`; `mockups.md`. [scope]
- [Q1] feature grouping into five units; [Q3] one api image, one web image and a database, started together.

| Unit ID | Directory | Kind | Complexity |
|---|---|---|---|
| U1 | u1-foundation | service | M |
| U2 | u2-leads | service | L |
| U3 | u3-dashboard | service | S |
| U4 | u4-web | ui | L |
| U5 | u5-platform | packaging | M |

## U1 u1-foundation

Components: AuthComponent, UsersComponent. Delivers the database schema for User, the login with an 8-hour token, the global authentication guard and roles guard, the owner-only user list, and the one response and error shape. Deployment: part of the api image. With it a seeded user can log in. Likely folders: `backend/src/auth`, `backend/src/users`, `backend/src/common`, `backend/prisma`.

## U2 u2-leads

Components: LeadsComponent, LeadHistoryComponent. Delivers lead create, read, search, edit and owner reassignment; phone normalization and uniqueness; the pipeline rules and the Lost reason; closed leads; the Waiting mark; the status history and edit history written in one transaction. Deployment: part of the api image. Likely folders: `backend/src/leads`, `backend/src/lead-history`.

## U3 u3-dashboard

Component: DashboardComponent. Delivers count and exact total per status and the recent activity feed (the latest 10 status moves and edits; added with the dashboard design, it is built). Deployment: part of the api image. Likely folder: `backend/src/dashboard`.

## U4 u4-web

Component: WebApp. Builds every screen of `mockups.md`: Login (M1), Dashboard (M2), Leads list (M3), New lead (M4), Lead details with edit, status moves and history (M5), Pipeline (M6), Users (M7), and the shell and states (M8). Deployment: the web image. Likely folder: `frontend`.

## U5 u5-platform

No component. Delivers Docker Compose with health checks, the Makefile (`make install`, `make test`, `make lint`), seed data, `.env.example`, the OpenAPI file, the README and the submission notes. Deployment: the compose file ties the images and the database together. Likely folders: repository root, `docs`.

## Assumptions & Open Questions

- Open questions: None.
- Complexity values are rough estimates. [assumption]
