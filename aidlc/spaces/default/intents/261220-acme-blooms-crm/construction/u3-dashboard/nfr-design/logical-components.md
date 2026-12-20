# Logical Components: u3-dashboard

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (performance, security, scalability, reliability, observability and tech-stack decisions), `functional-spec.md`, `contract-summary.md`; answers Q1 and Q2 (both A). [Q1]

| Component | Role | Failure domain |
|---|---|---|
| DashboardController | Two read routes, stats and activity | The api process |
| DashboardService | Applies the scope rule, builds the grouped stats and the merged activity | The api and database |
| Prisma client | Read queries only | The api and database |

The guard and the exception filter come from the foundation unit u1-foundation; the Lead, LeadHistory and LeadChange tables come from u2-leads and are only read. All components live in the api container.

## Assumptions & Open Questions

- Open questions: None.
