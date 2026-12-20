# Functional Specification: u3-dashboard

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `entities.md`, `rules.md`, `contract-summary.md`. [scope]

## Workflow W1 Read the dashboard numbers

1. A signed-in person asks for the stats.
2. The system limits the leads to the person's own when they are a salesperson (BR3.3).
3. For each of the four statuses it returns the count and the exact total (BR3.1, BR3.2).

## Workflow W2 Read the recent activity

1. A signed-in person asks for the recent activity.
2. The system limits the leads as in W1 (BR3.3), merges the latest status moves and edits and returns the 10 newest (BR3.4).

## Dependencies

This Unit depends on u1-foundation for sign-in and the role of the caller, and on u2-leads for the Lead, LeadHistory and LeadChange tables, which it only reads (contract C2). It never writes.

## Answer shapes

Stats: a list of four items {status, count, totalExpectedAmount}. Activity: a list of at most 10 items {id, kind, leadId, customerName, field, oldValue, newValue, changedAt, changedBy: {id, name}}; a status move uses the field name status, and the id is unique only together with the kind. Entries with the same time have no fixed order. A request without a valid token gets 401 and a database failure gets the standard 500 answer, both from the foundation unit.

## ER view

```mermaid
erDiagram
  LEAD ||--o{ LEAD_HISTORY : "read by activity"
  LEAD ||--o{ LEAD_CHANGE : "read by activity"
```

## Rules summary

See `rules.md`: BR3.1 to BR3.4.

## Assumptions & Open Questions

- Open questions: None.
