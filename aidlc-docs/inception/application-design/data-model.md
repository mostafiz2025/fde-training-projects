# Data Model: Acme Textiles Leave Management

Status: Approved

Basis: section 10 of `srs.md`. The database is PostgreSQL, managed with Prisma migrations. There are five entities.

## 1. Entity relationship diagram

```mermaid
erDiagram
    USER |o--o{ USER : "manages"
    USER ||--o| USER_PHOTO : "has"
    USER ||--o{ LEAVE_BALANCE : "has"
    USER ||--o{ LEAVE_REQUEST : "sends"
    USER ||--o{ DECISION : "makes"
    LEAVE_TYPE ||--o{ LEAVE_BALANCE : "is counted in"
    LEAVE_TYPE ||--o{ LEAVE_REQUEST : "classifies"
    LEAVE_REQUEST ||--o| DECISION : "receives"

    USER {
        uuid id PK "not null"
        text email UK "not null"
        text name "not null, NFC"
        text password_hash "not null"
        user_role role "not null"
        uuid manager_id FK "null only for line managers"
        timestamptz created_at "not null"
        text phone "null"
        text department "null"
        date joining_date "null"
    }
    USER_PHOTO {
        uuid user_id PK, FK "not null"
        text content_type "not null"
        bytea data "not null"
    }
    LEAVE_TYPE {
        uuid id PK "not null"
        text name UK "not null"
        int yearly_allowance "not null"
    }
    LEAVE_BALANCE {
        uuid id PK "not null"
        uuid user_id FK "not null, unique with type and year"
        uuid leave_type_id FK "not null, unique with user and year"
        int year "not null, unique with user and type"
        int days_left "not null, zero or more"
    }
    LEAVE_REQUEST {
        uuid id PK "not null"
        uuid requester_id FK "not null"
        uuid leave_type_id FK "not null"
        date start_date "not null"
        date end_date "not null"
        int working_days "not null, zero or more"
        text reason "not null"
        request_status status "not null"
        timestamptz created_at "not null"
    }
    DECISION {
        uuid id PK "not null"
        uuid request_id FK, UK "not null"
        uuid decided_by_id FK "not null"
        decision_outcome outcome "not null"
        text comment "not null"
        timestamptz decided_at "not null"
    }
```

## 2. Entities

| Entity | One row is | Notes |
|---|---|---|
| User | A person who can sign in | `email` is the sign-in identifier; `name` may be Bangla or English |
| LeaveType | Casual, Sick or Annual | Holds the initial configured yearly allowance |
| LeaveBalance | Days left for one user, one type and one year | Starts at the yearly allowance; created when first needed |
| LeaveRequest | One request | Dates are calendar dates without a time |
| Decision | The approval or rejection of one request | `decided_at` gives the approval date on the letter |
| UserPhoto | The photo of one user | Kept apart, so that lists of people never read pictures; deleted with its user |

A cancelled or pending request has no Decision. An approved or rejected request has exactly one, saved in the same transaction as the status.

## 3. Values

| Type | Values |
|---|---|
| user_role | EMPLOYEE, LINE_MANAGER, HR_OFFICER |
| request_status | PENDING, APPROVED, REJECTED, CANCELLED |
| decision_outcome | APPROVED, REJECTED |

## 4. Team hierarchy

| User | manager_id | Who decides their request |
|---|---|---|
| Employee | Their line manager | That line manager |
| HR officer | The designated line manager | The designated line manager |
| Line manager | Null | The HR officer, because of the requester's role |

## 5. Nullability and constraints

`manager_id`, `phone`, `department` and `joining_date` may be null; `manager_id` is null only for a line manager.

| Constraint name | Rule | Definition | Reference |
|---|---|---|---|
| user_email_key | Emails are unique | Unique (email) | FR-01 |
| user_manager_by_role | Only a line manager has no manager | Check ((role = 'LINE_MANAGER') = (manager_id IS NULL)) | SRS section 4 |
| leave_type_name_key | Type names are unique | Unique (name) | FR-09 |
| balance_user_type_year_key | One balance per user, type and year | Unique (user_id, leave_type_id, year) | FR-09 |
| balance_not_negative | A balance is never below zero | Check (days_left >= 0) | BR-04 |
| request_dates_ordered | End is not before start | Check (end_date >= start_date) | BR-07 |
| request_one_year | A request stays in one year | Check (year of start_date = year of end_date) | BR-08 |
| request_working_days | Working days are not negative | Check (working_days >= 0) | BR-01 |
| request_no_overlap | No shared date between a person's pending or approved requests | Exclusion constraint below | BR-05 |
| decision_request_key | At most one decision per request | Unique (request_id) | FR-10 |
| decision_comment_present | A comment is not blank | Check (length(btrim(comment)) > 0) | BR-11 |

Foreign keys restrict deletion, except that a photo goes with its user; the application deletes none of these rows.

## 6. Hand-written SQL migration

Prisma's schema language cannot express check or exclusion constraints, so they are written by hand in a migration file and committed. The overlap rule is:

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE leave_request
  ADD CONSTRAINT request_no_overlap
  EXCLUDE USING gist (
    requester_id WITH =,
    daterange(start_date, end_date, '[]') WITH &&
  )
  WHERE (status IN ('PENDING', 'APPROVED'));
```

The range `[]` includes both ends, so a request that starts on the last day of another one overlaps it (AC-12). Rejected and cancelled requests are outside the constraint (AC-14). API tests run against these migrations, so a missing constraint is caught.

## 7. Indexes

| Index | Columns | Used by |
|---|---|---|
| request_requester_status_idx | LEAVE_REQUEST (requester_id, status) | My requests, team lists, overlap check |
| request_status_created_idx | LEAVE_REQUEST (status, created_at) | Pending-first and filtered lists |
| user_manager_idx | USER (manager_id) | Finding a manager's team |

Primary keys and unique constraints have their own indexes.

## 8. Time

Timestamps are stored in UTC and shown in Dhaka time. Leave dates are plain calendar dates, and "today" is taken in Dhaka time.

## 9. Seed data

Invented data: one HR officer, two line managers (one of them the designated line manager), several employees with Bangla and English names, the three leave types, balances for the current year, and sample requests that are pending, approved and rejected. The seed only creates missing rows and never changes existing ones (`application-design.md`, section 13).
