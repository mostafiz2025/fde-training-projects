# Acme Blooms CRM — UI/UX Design Specification

## 1. Purpose

This document defines the visual direction, page layouts, reusable components, and interaction guidelines for the Acme Blooms Leads and Pipeline CRM. It is the implementation guide for the Next.js frontend and follows the approved premium floral SaaS dashboard direction.

All customer records, counts, amounts, statuses, and activity events in the finished application must come from the NestJS REST API. Mockup data is illustrative only.

## 2. Product Identity

- Product: Acme Blooms CRM
- Tagline: Flowers for Life
- Users: Owner and Salesperson
- Design direction: Premium, modern, friendly SaaS dashboard with subtle floral branding.

## 3. Technology Context

- Frontend: Next.js + TypeScript
- Styling: Tailwind CSS
- UI components: shadcn/ui
- Icons: Lucide
- Backend: NestJS REST API
- Database: PostgreSQL through NestJS and Prisma ORM
- Development environment: Docker / Docker Compose

The browser must communicate with the NestJS API. Do not connect the frontend directly to PostgreSQL or Prisma.

## 4. Visual Design System

Use a premium botanical visual language:
- Deep botanical green sidebar.
- Warm off-white workspace background.
- White cards, tables, forms, and panels.
- Soft blush floral imagery in selected decorative areas.
- Restrained pastel status colors.
- Rounded corners, subtle borders, and soft shadows.
- Clear typography and accessible contrast.
- Floral decoration must remain subtle and must not reduce usability.

### Suggested color tokens

| Token | Value | Usage |
|---|---|---|
| Brand green | `#123F2A` | Sidebar and brand areas |
| Primary green | `#16834A` | Primary buttons and active navigation |
| Deep green | `#0B2F20` | Hover and emphasized text |
| Workspace | `#F7F6F4` | Main page background |
| Surface | `#FFFFFF` | Cards, tables, dialogs |
| Soft blush | `#FCECEF` | Hero/banner background |
| Text primary | `#17211B` | Main text |
| Text secondary | `#66736B` | Supporting text |
| Border | `#E6EAE6` | Dividers and card borders |
| New blue | `#DBEAFE` | New status |
| Proposal amber | `#FEF0CC` | Proposal Sent status |
| Won green | `#D8F3E5` | Won status |
| Lost rose | `#FFE0E5` | Lost status |
| Waiting orange | `#FFEDD5` | Waiting indicator |

Centralize colors as design tokens.

### Typography

Use Inter or Geist for application UI.
- Page title: 28–32px, semibold/bold.
- Section title: 18–22px, semibold.
- KPI metric: 28–36px, bold.
- Body: 14–16px.
- Table: 13–14px.
- Labels/helper text: 12–13px.

Decorative typography may be used for a short brand tagline only, never for forms, tables, navigation, or numeric data.

## 5. Application Shell

### Sidebar
- Dark botanical green background.
- Acme Blooms flower mark and wordmark at the top.
- Navigation: Dashboard, Leads, Pipeline, Users (Owner only).
- Active navigation item uses a lighter green rounded background.
- Current user's avatar, name, and role near the bottom.
- Logout action at the bottom.
- Use consistent Lucide icons.
- Do not show navigation items for features that are not implemented.

### Top bar
- Global search input: “Search by name or phone…”
- Authenticated user's avatar/name and account menu.
- Notification icon only if notification functionality is implemented.

### Responsive behavior
- Desktop: persistent/collapsible sidebar and multi-column dashboard.
- Tablet: collapsible sidebar; cards wrap into two columns.
- Mobile: sidebar becomes a drawer or compact navigation; cards stack vertically.
- Forms use one column on small screens.
- Tables may scroll horizontally or become compact lead cards on mobile. Never shrink text to unreadable sizes.

## 6. Dashboard Page

The dashboard is the primary landing page after login.

### Welcome section
Show a greeting using the authenticated user's real name, supporting text such as “Track your leads and grow your business with Acme Blooms,” and a subtle floral banner image or illustration. Do not hardcode a particular user's name.

### KPI cards
Display four pipeline metrics: New, Proposal Sent, Won, and Lost. Each card shows status label, lead count, total expected amount for that status, and a status icon. Show trend indicators only if valid comparison data is supplied by the API; never invent percentage changes.

Use blue for New, amber for Proposal Sent, green for Won, and rose/red for Lost.

### Pipeline overview
Show the required flow: `New → Proposal Sent → Won / Lost`.

Each stage summary shows stage name, lead count, and total expected amount. Use connected horizontal stage cards on desktop; stack or horizontally scroll on smaller screens.

Business rules:
- New can move to Proposal Sent.
- Proposal Sent can move to Won or Lost.
- Lost requires a reason.
- Won and Lost are closed terminal states.

### Recent Activity
Show recent lead activity in a vertical timeline. Include lead/customer name, action or status change, user who performed the action, date and time, changed field and previous/new values for lead information edits, and Lost reason when applicable. Use actual audit/history data from the API; do not fabricate activities.

### Recent Leads table
Recommended columns: Customer, Phone, Source, Expected Amount, Status, Assigned To, Created At, Actions.

Requirements:
- Newest leads first.
- Search by customer name or phone.
- Status displayed as a colored badge.
- Source displayed as a compact badge.
- Row action opens lead details.
- No pagination for the initial version; display one list.
- Include loading, empty, and error states.

If the list becomes too large in future, pagination or infinite scrolling can be introduced as a later enhancement.

### Sales Overview
An optional donut chart may show lead distribution by pipeline stage, lead count, percentage share calculated from actual counts, and total expected amount. Label amounts “Total Expected Amount”; do not imply realized revenue. If no chart library is already available, use a simple accessible summary instead of adding an unnecessary dependency.

## 7. Leads Page

### Header
- Title: “Leads”
- Description: “Manage customer enquiries and sales opportunities.”
- Primary action: “Add New Lead”

### Search and filters
- Search by customer name or phone.
- Filter by status and source.
- Owner may filter by assigned salesperson.
- Salesperson sees only their assigned leads.
- Display newest leads first.
- No pagination in the initial version.

### Create Lead form
Fields: Customer Name (required), Phone Number (required), Source (Phone, Facebook, Website), Note, Expected Amount (BDT), and Assigned Salesperson (assignment behavior follows backend permissions).

Form behavior:
- Validate required fields.
- Show field-level validation messages.
- Display duplicate-phone errors returned by the API.
- Prevent repeated submission while saving.
- Show success feedback only after the API confirms creation.

## 8. Lead Details and Editing

Lead details should show customer name, phone number, source, note, expected amount, current pipeline status, assigned salesperson, created date, last updated date, and Waiting indicator when applicable.

### Lead editing rules

**Salesperson:** Can edit their own assigned lead's customer name, phone, source, note, and expected amount.

**Owner:** Can edit all leads' customer name, phone, source, note, and expected amount, and can change the assigned salesperson.

**Closed leads:** Won and Lost leads are closed and cannot be edited.

**Status:** Status must not be editable through the general lead edit form. Status changes must use the dedicated status update action and obey pipeline transition rules.

### Edit form behavior
- Provide an Edit action on eligible lead details.
- Pre-fill the form with current values.
- Validate fields and show API errors.
- Phone number must be normalized and checked for duplicates.
- Reject duplicate phone numbers, including conflicts with another lead.
- Show success feedback only after the API confirms the update.

### Audit history for edits
Every successful lead information edit must be recorded and displayed in activity history:
- Lead ID
- Field name
- Previous value
- New value
- User who made the change
- Date and time

Do not expose edit controls to unauthorized users. Backend authorization remains mandatory.

## 9. Status Update Interaction

- Offer only valid next actions.
- New can move to Proposal Sent.
- Proposal Sent can move to Won or Lost.
- Require a reason when moving a lead to Lost.
- Do not show status-changing controls for closed Won or Lost leads.
- Explain that a closed lead cannot be changed.
- Status changes must create a history record.

## 10. Pipeline Page

Provide a focused view of leads by stage: New, Proposal Sent, Won, Lost.

Each lead card may show customer name, phone, expected amount, source, and assigned salesperson where permitted.

Waiting is an attention indicator, not a fifth pipeline stage. Show a Waiting badge alongside the lead's actual status.

Drag-and-drop is optional. If implemented, it must enforce all backend transition rules and require a Lost reason. A status action menu is a safer initial implementation.

## 11. Users and Authentication UI

- No public sign-up page.
- Users are created through database seed data.
- Login is available to seeded Owner and Salesperson accounts.
- Login session duration: 8 hours.
- Provide login, logout, and unauthorized/expired-session handling.
- Never expose seeded passwords in the UI or source-controlled production configuration.
- Users navigation/list is Owner-only if user listing is implemented.

## 12. Waiting Indicator

A lead is Waiting when:
- Its status is New or Proposal Sent; and
- Seven full days have elapsed since its creation or most recent status change.

A status change resets the Waiting timer. Won and Lost leads must never be marked Waiting.

Waiting is a calculated indicator, not a separate pipeline status. Display it as a small orange badge alongside the real lead status.

## 13. Status and Source Badges

| Status | Visual treatment |
|---|---|
| New | Soft blue background, blue text |
| Proposal Sent | Soft amber background, amber text |
| Won | Soft green background, green text |
| Lost | Soft rose background, rose/red text |
| Waiting | Soft orange background, orange text; shown alongside actual status |

Always include text labels; do not communicate status through color alone. Lead sources are Phone, Facebook, and Website, displayed as compact badges.

## 14. Reusable Components

Suggested components:
- `AppSidebar`
- `AppHeader`
- `PageHeader`
- `StatCard`
- `PipelineStageCard`
- `PipelineBoard`
- `LeadTable`
- `LeadCard`
- `LeadStatusBadge`
- `LeadSourceBadge`
- `WaitingBadge`
- `ActivityTimeline`
- `LeadForm`
- `LeadEditForm`
- `LeadDetails`
- `SearchInput`
- `FilterBar`
- `EmptyState`
- `LoadingState`
- `ErrorState`
- `ConfirmDialog`

Use shadcn/ui components where appropriate: Button, Card, Input, Select, Table, Dialog, DropdownMenu, Badge, Skeleton, and Tooltip.

## 15. Interaction and Accessibility

- Every interactive element must perform its stated action.
- Provide hover, focus, active, disabled, loading, and error states.
- Use semantic headings and form labels.
- Support keyboard navigation and visible focus indicators.
- Maintain adequate color contrast.
- Do not rely on color alone to communicate status.
- Confirm destructive or irreversible actions where appropriate.
- Use toast notifications for API-confirmed success or failure.
- Ensure controls are usable on touch devices.

## 16. Data and Business Rule Integrity

The NestJS backend is the authority for business rules and permissions.

- Never rely only on frontend hiding for authorization.
- Salespersons can only access their own assigned leads.
- Owner can access all leads.
- Public registration is not available; users are provisioned through seed data.
- Login session duration is 8 hours.
- Phone normalization and uniqueness must be enforced by backend logic and database constraints.
- Lead information can be edited only by authorized users and only while the lead is open.
- Status must be changed through the dedicated status workflow.
- Lost requires a reason.
- Won and Lost are closed and cannot be edited or changed.
- Every status change and successful information edit must create an audit record.
- Waiting is calculated after seven full days since creation or last status change; closed leads are excluded.
- Dashboard counts and amounts must come from real API responses.
- Format money in BDT (৳) and handle monetary values safely.
- Display dates and times consistently using the application's configured timezone.

## 17. Required UI States

Every data-driven page must handle:
1. Loading — skeletons or clear loading indicator.
2. Empty — explain that no records are available and show a relevant next action.
3. Error — helpful message and retry option where appropriate.
4. Success — confirm completed actions.
5. Permission — appropriate access-denied or not-found experience.
6. Validation — field-level errors and API validation feedback.
7. Session expired — redirect to login or show a clear re-authentication message.

## 18. Out of Scope

Do not implement:
- Reminders
- Teams
- Quotations
- Email integration
- File uploads
- Public sign-up
- Lead list pagination in the initial version

## 19. Design Acceptance Criteria

The frontend design is acceptable when:
- Acme Blooms branding is consistent.
- Dashboard follows the approved premium floral SaaS direction.
- Sidebar clearly identifies the active page.
- Dashboard displays all four pipeline stages.
- Counts and expected amounts come from the API.
- Leads can be searched by name or phone.
- Lead list is newest-first and has no pagination in the initial version.
- Eligible open leads can be edited according to role permissions.
- Closed leads cannot be edited.
- Status changes use a separate action and obey pipeline rules.
- Lost status requires a reason.
- Duplicate phone numbers are rejected after normalization.
- Activity history shows status changes and field edits, including who made them and when.
- Waiting is shown independently from pipeline status and never appears on closed leads.
- Owner and Salesperson views respect role permissions.
- There is no public sign-up; seeded users can log in.
- Session expiry is handled at 8 hours.
- Layout works on desktop, tablet, and mobile.
- Loading, empty, error, permission, and expired-session states are designed.
- No out-of-scope feature is introduced.

## 20. Instructions for the Coding Agent

Use this file as the frontend UI/UX design specification.

Before implementation:
1. Inspect the existing repository structure and conventions.
2. Review the backend API contract and authentication flow.
3. Confirm response shapes for leads, dashboard statistics, users, and lead history/audit events.
4. Identify existing pages, components, and dependencies.
5. Check the current project brief and ensure these UI rules do not conflict with approved backend requirements.

During implementation:
- Build a consistent design system with centralized color, spacing, radius, and typography tokens.
- Use reusable components.
- Keep API integration separate from presentation components.
- Use typed API response models.
- Do not hardcode mockup data in production UI.
- Do not invent API endpoints or response fields.
- Keep business-rule enforcement in NestJS.
- Implement responsive layouts and accessible interactions.
- Update documentation when implementation decisions change.

The final result should look polished and welcoming while remaining a practical CRM that accurately implements the Acme Blooms project requirements.
