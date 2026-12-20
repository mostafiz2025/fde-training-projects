# Data Model: Acme Blooms Leads & Pipeline CRM

BMAD agent: Winston (System Architect)

The full diagram is in `erd.md`; the source of truth is `backend/prisma/schema.prisma`.

| Table | Purpose | Key fields |
| --- | --- | --- |
| User | Owner and salespeople | id, email (unique), name, password (bcrypt hash), role (OWNER or SALESPERSON) |
| Lead | One enquiry | id, customerName, phone (unique, `+8801XXXXXXXXX`), source, note, expectedAmount Decimal(12,2), status, lostReason, assignedToId, statusChangedAt, createdAt, updatedAt |
| LeadChange | One row per edited field | id, leadId, changedById, field, oldValue, newValue, changedAt |
| LeadHistory | One row per status change | id, leadId, changedById, oldStatus, newStatus, changedAt |

Indexes: unique on phone and email; (assignedToId, createdAt desc), createdAt desc and status on Lead; (leadId, changedAt) on LeadHistory and on LeadChange.
