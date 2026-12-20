# Business Rules: u3-dashboard

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` FR13, NFR10; `stories.md` US6.1, US6.2. [scope]
- [Q1] counts and who sees what; [Q2] recent activity.

```yaml
rules:
  - id: BR3.1
    statement: The dashboard shows a count and a total for each of the four statuses.
    category: calculation
    applies_to: dashboard stats
    trigger: stats request
    logic: "FOR each status of NEW, PROPOSAL_SENT, WON, LOST return the number of leads and the sum of their expected amounts; a status with no lead gives 0 and 0.00"
    violation: not applicable
    source: FR13
  - id: BR3.2
    statement: Totals are exact.
    category: calculation
    applies_to: dashboard stats
    trigger: stats request
    logic: "Add amounts as exact decimals and send the total as a string with two places; 0.10 plus 0.20 is 0.30, never a floating-point sum"
    violation: not applicable
    source: NFR10
  - id: BR3.3
    statement: A salesperson sees numbers for their own leads only; the owner sees all.
    category: authorization
    applies_to: dashboard stats, recent activity
    trigger: any dashboard request
    logic: "IF the caller is a salesperson THEN count and list only leads assigned to them; ELSE all leads"
    violation: not applicable
    source: FR13
  - id: BR3.4
    statement: The recent activity feed shows the 10 latest changes, newest first.
    category: policy
    applies_to: recent activity
    trigger: activity request
    logic: "Take the latest 10 status moves and the latest 10 edits of the visible leads, merge them, sort by time newest first and keep 10; each entry names its kind, lead, field, old and new value, who and when; the feed never changes data"
    violation: not applicable
    source: FR13
```

| Rule | Summary |
|---|---|
| BR3.1 | Count and total for each of four statuses |
| BR3.2 | Exact decimal totals |
| BR3.3 | Salesperson sees own leads only |
| BR3.4 | Ten latest changes, newest first |

## Assumptions & Open Questions

- The recent activity feed was added with the dashboard design and has no story of its own; it is traced to FR13 only. [assumption]
- Open questions: None.
