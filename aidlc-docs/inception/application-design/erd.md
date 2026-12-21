# Entity Relationship Diagram: Acme Blooms Leads & Pipeline CRM

BMAD agent: Winston (System Architect)
Status: Draft for approval

![ERD picture](erd.png)

The same diagram as text (Mermaid), so it can be edited:

```mermaid
erDiagram
  User ||--o{ Lead : "is assigned"
  User ||--o{ LeadHistory : "changes status"
  User ||--o{ LeadChange : "edits"
  Lead ||--o{ LeadHistory : "has history"
  Lead ||--o{ LeadChange : "has edits"

  User {
    string id PK "uuid"
    string name
    string email UK
    string password "bcrypt hash"
    enum role "OWNER | SALESPERSON"
    datetime createdAt
    datetime updatedAt
  }

  Lead {
    string id PK "uuid"
    string customerName
    string phone UK "normalized +8801XXXXXXXXX"
    enum source "PHONE | FACEBOOK | WEBSITE"
    string note "optional"
    decimal expectedAmount "Decimal(12,2), BDT"
    enum status "NEW | PROPOSAL_SENT | WON | LOST"
    string lostReason "required when LOST"
    string assignedToId FK
    datetime statusChangedAt "last status move or creation; Waiting counts from here"
    datetime createdAt
    datetime updatedAt
  }

  LeadChange {
    string id PK "uuid"
    string leadId FK
    string changedById FK
    string field "customerName, phone, source, note, expectedAmount, assignedToId"
    string oldValue "optional"
    string newValue "optional"
    datetime changedAt
  }

  LeadHistory {
    string id PK "uuid"
    string leadId FK
    string changedById FK
    enum oldStatus
    enum newStatus
    datetime changedAt
  }
```

## Keys, constraints and indexes
| Table | Constraint | Purpose |
|---|---|---|
| User | `email` unique | One account per email |
| Lead | `phone` unique | Database-level duplicate prevention |
| Lead | `assignedToId` foreign key to User, required | Exactly one salesperson per lead |
| Lead | index on `(assignedToId, createdAt desc)` | Salesperson list, newest first |
| Lead | index on `createdAt desc` | Owner list, newest first |
| Lead | index on `status` | Dashboard grouping |
| LeadHistory | `leadId` foreign key to Lead; index on `(leadId, changedAt)` | History per lead |
| LeadHistory | `changedById` foreign key to User | Who made the change |
| LeadChange | `leadId` foreign key to Lead; index on `(leadId, changedAt)` | Edit history per lead |
| LeadChange | `changedById` foreign key to User | Who made the edit |

## Notes
- `expectedAmount` is `Decimal(12,2)`; it is sent and received as a string to avoid floating-point errors.
- History and edit rows are only ever inserted, never updated or deleted (audit trail).
- `isWaiting` is not stored; it is computed from `statusChangedAt`, so editing details does not reset it.
- `lostReason` is checked by the API: required for `LOST`, empty otherwise.
