# Entities: u3-dashboard

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `unit-of-work.md` (U3 u3-dashboard: DashboardComponent). [scope]
- `components.md`, `requirements.md` FR13, NFR10; `stories.md` US6.1, US6.2. [scope]
- [Q1] and [Q2] answered A.

```yaml
entities:
  - name: StatusSummary
    description: A read-only answer, not stored. For one status, how many leads there are and their exact total amount.
    attributes:
      - { name: status, type: choice, required: true, allowed_values: [NEW, PROPOSAL_SENT, WON, LOST] }
      - { name: count, type: integer, required: true, constraints: "0 when no lead has this status" }
      - { name: totalExpectedAmount, type: money, required: true, constraints: "exact decimal sent as a string with two places, 0.00 when empty" }
    constraints:
      - there is exactly one StatusSummary for each of the four statuses
    relationships:
      - "computed from the Lead rows owned by the leads unit"
  - name: ActivityEntry
    description: A read-only answer, not stored. One status move or one edited field, shown in the recent activity feed.
    attributes:
      - { name: id, type: identifier, required: true }
      - { name: kind, type: choice, required: true, allowed_values: [STATUS, EDIT] }
      - { name: leadId, type: identifier, required: true }
      - { name: customerName, type: text, required: true }
      - { name: field, type: text, required: true }
      - { name: oldValue, type: text, required: false }
      - { name: newValue, type: text, required: false }
      - { name: changedBy, type: object, required: true, constraints: "id and name of the person" }
      - { name: changedAt, type: timestamp, required: true }
    constraints:
      - at most 10 entries, newest first
    relationships:
      - "built from LeadHistory and LeadChange rows owned by the leads unit"
```

This Unit stores nothing of its own. It reads Lead, LeadHistory and LeadChange and shapes two answers.

## Assumptions & Open Questions

- Open questions: None.
