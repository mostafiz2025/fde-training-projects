# Logical Components: u4-web

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (performance, security, scalability, reliability, observability and tech-stack decisions), `functional-spec.md`; answers Q1 to Q3 (all A). [Q1]

| Component | Role | Failure domain |
|---|---|---|
| Shell | Reads the saved session, sends a signed-out person to login, builds the role menu, the drawer and the search box | The browser |
| StatusBadge | Shows the status and the Waiting mark | The browser |
| Request helper and session storage (lib/api.ts) | Adds the token, unwraps the standard answer, turns failures into errors, ends an expired session | The browser and the api |
| Lead helpers (lib/leads.ts) | Next allowed statuses, money and date display, edit comparison | The browser |
| Page components | Login, dashboard, leads, new lead, lead details, pipeline, users and the start page | The browser |

Stack: Next.js 15, React 19, TypeScript strict and Tailwind v4, with Vitest unit tests on the helpers in lib/; the page components have no automated test (known limit).

The api, the token and the data come from u1-foundation, u2-leads and u3-dashboard. The web container only serves the pages.

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to all. [assumption]
- Open questions: None.
