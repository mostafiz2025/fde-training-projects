# Risk and Sequencing Rationale

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- [Q1] and [Q3]; `unit-of-work-dependency.md`; `bolt-plan.md`. [scope]

## Order and why

1. B1 u1-foundation first: it is the walking skeleton (smallest working slice) and every other Unit depends on it.
2. B2 u2-leads second: it holds the riskiest rules (phone normalization and uniqueness, pipeline moves, history in one transaction). The person's worry is time, so these rules are tackled before screens.
3. B3 u3-dashboard third: it reads what B2 writes, so it must follow it (graph edge u3 to u2).
4. B4 u4-web fourth: it needs all three api Units.
5. B5 u5-platform last: it packages and proves the whole thing runs.

The order follows the dependency graph; no Bolt is placed ahead of a Unit it depends on, so there is no deviation from topological order to justify.

## Heuristic

A walking-skeleton-first argument (Cockburn) for B1, then a risk-first argument for B2. A scoring model such as WSJF (weighted shortest job first) was not used: five Bolts in one dependency chain leave nothing to rank.

## Assumptions & Open Questions

- Open questions: None.
