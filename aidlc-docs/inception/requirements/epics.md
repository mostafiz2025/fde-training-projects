# Epics: Acme Blooms Leads & Pipeline CRM

BMAD agent: Sofia (Product Owner)
Inputs: `brd.md`, `prd.md`, `srs.md`, `personas.md`
Status: Draft for approval

| Epic | Name | Outcome (what is true when done) | Features | FRs | Build order |
|---|---|---|---|---|---|
| E5 | Platform: Docker, setup, tests | A fresh clone runs `make install && make test` and `docker compose up`; seed users exist; OpenAPI file exists | (cross-cutting) | NFR5-NFR9 | 1 (riskiest path first) |
| E1 | Auth and roles | Owner and salesperson can log in; the backend enforces who may do what | F5 | FR1, FR11, FR14 | 2 |
| E2 | Lead capture with duplicate prevention | A lead can be created, viewed and corrected; the same phone, however typed, is refused, also when editing | F1, F2, F9 | FR2, FR3, FR4, FR15, FR16, FR17 | 3 |
| E3 | Pipeline and history | A lead moves only along allowed steps; Lost needs a reason; closed leads are frozen; every change is recorded | F3, F8 | FR5-FR9 | 4 |
| E4 | Search, Waiting and dashboard | Leads can be found by name or phone, Waiting leads are marked, and each stage shows count and total BDT | F4, F6, F7 | FR10, FR12, FR13 | 5 |

## Scope boundary
In: everything in the table. Out (decided by the brief): reminders, teams, quotations, email integration, file uploads.

## Why this order
E5 comes first because a project that does not install, test and start on a fresh machine fails the hand-in checks, so that path is proven early. E1 comes next because every other endpoint needs the user and role. E2 then E3 follow the data: a lead must exist before it can move. E4 reads what E2 and E3 produce.
