# Project Brief: Acme Blooms – Leads and Pipeline CRM

## 1. Project Overview

Acme Blooms is a flower shop that receives customer enquiries about wedding flowers and event decorations through phone calls, Facebook, and its website.

Currently, customer enquiries are managed manually using notebooks. This creates problems such as duplicate customer records, multiple staff contacting the same customer, inconsistent pricing, and difficulty tracking potential sales.

The goal of this project is to develop a simple and efficient Customer Relationship Management (CRM) system that centralizes all customer enquiries, manages sales leads, tracks their progress, and provides sales statistics.

The system will allow salespeople to manage their assigned leads while the shop owner can monitor all leads and overall sales performance.

## 2. Project Objectives

- Centralize all customer enquiries in one system.
- Prevent duplicate leads using normalized phone numbers.
- Assign each lead to a specific salesperson.
- Manage leads through a structured sales pipeline.
- Track lead activity and status changes.
- Identify leads that have not been updated for seven days.
- Provide dashboard statistics for each pipeline stage.
- Implement role-based access control for Owner and Salesperson.

## 3. Technology Stack

### Backend
- NestJS
- TypeScript
- RESTful API
- JWT Authentication
- Role-Based Access Control (RBAC)

### Frontend
- Next.js
- TypeScript
- Responsive UI
- API Integration

### Database
- PostgreSQL
- Prisma ORM

### Development and Deployment
- Docker
- Docker Compose
- Environment Variables

## 4. Core Features and Functional Requirements

### 4.1 Lead Management

Users should be able to create and manage customer enquiries.

Each lead must contain:

- Customer Name
- Phone Number
- Lead Source (Phone, Facebook, Website)
- Note
- Expected Amount (BDT)
- Assigned Salesperson
- Lead Status
- Created Date
- Updated Date

Users should be able to create and view leads according to their permissions.

### 4.2 Duplicate Phone Number Prevention

The system must prevent duplicate leads using the same phone number.

Phone numbers must be normalized before validation and storage.

For example:
- `01711-000000`
- `01711000000`
- `+8801711000000`

These formats should be recognized as the same phone number when they represent the same number.

Database-level uniqueness must also be enforced.

### 4.3 Lead Pipeline Management

Every lead must follow a predefined sales pipeline.

Available statuses:

1. New
2. Proposal Sent
3. Won
4. Lost

Business rules:

- New leads can move to Proposal Sent.
- Proposal Sent leads can move to Won or Lost.
- A Lost lead must have a reason.
- Won and Lost leads are considered closed.
- Closed leads cannot be modified or moved to another status.

### 4.4 Lead Search and Filtering

The system must support searching leads by:

- Customer Name
- Phone Number

Search results must be displayed in descending order by creation date (newest first).

### 4.5 User Roles and Permissions

The system must support two roles:

**Owner**
- Can view all leads.
- Can access all lead records.
- Can monitor overall pipeline statistics.

**Salesperson**
- Can view only their assigned leads.
- Can manage their own leads.
- Cannot access leads assigned to other salespeople.

All access restrictions must be enforced on the backend, not just the frontend.

### 4.6 Waiting Lead Detection

Every lead must display its creation date.

If a lead has not been updated for seven days, it must be marked as Waiting.

Waiting should be calculated based on the last relevant lead activity and displayed clearly in the interface.

### 4.7 Dashboard and Sales Statistics

The dashboard must display statistics for each pipeline stage.

For every stage, show:

- Total number of leads.
- Total expected amount in BDT.

Example:

| Status | Lead Count | Total Expected Amount |
|---|---:|---:|
| New | 5 | ৳100,000 |
| Proposal Sent | 3 | ৳140,000 |
| Won | 2 | ৳80,000 |
| Lost | 1 | ৳20,000 |

Statistics should respect user permissions.

### 4.8 Lead Activity History

The system must maintain a history of every lead status change.

Each history record must contain:

- Lead ID
- Previous Status
- New Status
- User who performed the change
- Date and Time of the change

Activity history must be preserved for auditing purposes.

## 5. Database Design

Use PostgreSQL with Prisma ORM.

Suggested database models:

### User
- id
- name
- email
- password
- role
- createdAt
- updatedAt

### Lead
- id
- customerName
- phone
- source
- note
- expectedAmount
- status
- lostReason
- assignedToId
- createdAt
- updatedAt

### LeadHistory
- id
- leadId
- changedById
- oldStatus
- newStatus
- changedAt

Define appropriate relationships, indexes, constraints, and unique fields using Prisma.

## 6. Backend Architecture

Build the backend using NestJS with a modular architecture.

Suggested modules:

- AuthModule
- UsersModule
- LeadsModule
- DashboardModule
- LeadHistoryModule
- PrismaModule

Implement:

- RESTful API endpoints.
- JWT-based authentication.
- Role-based authorization.
- Request validation.
- Centralized exception handling.
- Proper database transactions.
- Secure password hashing.
- Consistent API response structures.

Ensure that business rules are enforced at the backend level.

## 7. Frontend Architecture

Build the frontend using Next.js and TypeScript.

Suggested pages:

- Login Page
- Dashboard
- Leads List
- Create Lead
- Lead Details
- Lead Activity History

The interface should provide:

- Responsive design.
- Clear lead status indicators.
- Search functionality.
- Lead creation forms.
- Pipeline status management.
- Dashboard statistics.
- Role-based UI access.

The frontend must communicate with the NestJS backend through REST APIs.

## 8. Docker Configuration

Use Docker to simplify the development environment.

Requirements:

- Configure PostgreSQL using Docker.
- Use Docker Compose for service management.
- Configure environment variables.
- Ensure Prisma can connect to the PostgreSQL container.
- Provide clear instructions for starting and stopping the development environment.

## 9. API Requirements

Suggested REST API endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /auth/login | User login |
| GET | /users | List users (Owner) |
| POST | /leads | Create lead |
| GET | /leads | List and search leads |
| GET | /leads/:id | Get lead details |
| PATCH | /leads/:id/status | Update lead status |
| GET | /leads/:id/history | Get lead activity history |
| GET | /dashboard/stats | Get pipeline statistics |

Additional endpoints may be implemented when required by the architecture.

## 10. Business Rules and Constraints

- A phone number must be unique after normalization.
- Every lead must have one assigned salesperson.
- Salespeople can only access their own leads.
- Owners can access all leads.
- Lost leads require a reason.
- Won and Lost leads cannot be reopened or modified.
- Leads untouched for seven days must be marked Waiting.
- Every status change must create a history record.
- Dashboard statistics must be calculated from actual database records.
- All monetary values must be handled safely without floating-point precision errors.

## 11. Out of Scope

The following features are explicitly excluded:

- Reminders
- Teams
- Quotations
- Email integration
- File uploads

Do not implement these features as part of this project.

## 12. Expected Deliverables

The completed project should include:

1. A functional NestJS REST API.
2. A Next.js frontend application.
3. PostgreSQL database integration.
4. Prisma schema and migrations.
5. JWT authentication and authorization.
6. Complete Lead Management functionality.
7. Sales Pipeline Management.
8. Dashboard and statistics.
9. Lead Activity History.
10. Docker and Docker Compose configuration.
11. Environment variable examples.
12. Project setup and installation documentation.

## 13. Final Goal

Develop a clean, maintainable, secure, and fully functional CRM application for Acme Blooms.

The final system must allow the shop owner and salespeople to manage customer enquiries efficiently, track sales opportunities through the pipeline, prevent duplicate records, and monitor potential revenue through a centralized dashboard.
