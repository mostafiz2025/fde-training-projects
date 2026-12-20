# Entities: u2-leads

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `unit-of-work.md` (U2 u2-leads: LeadsComponent, LeadHistoryComponent). [scope]
- `components.md`, `requirements.md`, `stories.md` US2.x to US5.x, `contract-summary.md`. [scope]
- [Q1] to [Q4] answered A.

```yaml
entities:
  - name: Lead
    description: A possible customer of Acme Blooms that a salesperson works through the pipeline.
    attributes:
      - { name: id, type: identifier, required: true, unique: true }
      - { name: customerName, type: text, required: true }
      - { name: phone, type: text, required: true, unique: true, constraints: "stored normalized as +8801XXXXXXXXX" }
      - { name: source, type: choice, required: true }
      - { name: note, type: text, required: false }
      - { name: expectedAmount, type: money, required: true, constraints: "exact decimal with two places, never floating point" }
      - { name: status, type: choice, required: true, allowed_values: [NEW, PROPOSAL_SENT, WON, LOST], default: NEW }
      - { name: lostReason, type: text, required: false, constraints: "required when status is LOST" }
      - { name: assignedToId, type: identifier, required: true }
      - { name: statusChangedAt, type: timestamp, required: true, default: "now" }
      - { name: createdAt, type: timestamp, required: true, default: "now" }
    constraints:
      - phone is unique across all leads
      - WON and LOST are closed and never change again
    relationships:
      - "one Lead is assigned to one User (owned by the foundation unit)"
      - "one Lead has many LeadHistory rows and many LeadChange rows"
  - name: LeadHistory
    description: One row for each status move of a lead.
    attributes:
      - { name: id, type: identifier, required: true, unique: true }
      - { name: leadId, type: identifier, required: true }
      - { name: changedById, type: identifier, required: true }
      - { name: oldStatus, type: choice, required: true }
      - { name: newStatus, type: choice, required: true }
      - { name: changedAt, type: timestamp, required: true, default: "now" }
    constraints:
      - a row is written in the same transaction as the status change
    relationships:
      - "many LeadHistory rows belong to one Lead"
  - name: LeadChange
    description: One row for each edited field of a lead, with the old and new value.
    attributes:
      - { name: id, type: identifier, required: true, unique: true }
      - { name: leadId, type: identifier, required: true }
      - { name: field, type: text, required: true }
      - { name: oldValue, type: text, required: false }
      - { name: newValue, type: text, required: false }
      - { name: changedById, type: identifier, required: true }
      - { name: changedAt, type: timestamp, required: true, default: "now" }
    constraints:
      - rows are written in the same transaction as the edit
    relationships:
      - "many LeadChange rows belong to one Lead"
```

A Lead is the only thing the pipeline moves. Every lead also stores updatedAt, and history and change rows are indexed by lead and time. History rows and change rows are written once and never edited.

## Assumptions & Open Questions

- Open questions: None.
