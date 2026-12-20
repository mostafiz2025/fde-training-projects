# Design System Mapping

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `acme-blooms-crm-design.md` sections 3, 4, 13 and 14; answers Q5 and Q6. [Q6]

## Stack (answer Q6: follow the design exactly)

Tailwind CSS for styling, shadcn/ui style components (Button, Card, Input, Select, Table, Dialog, DropdownMenu, Badge, Skeleton) written into `frontend/components/ui/`, Lucide icons through `lucide-react`. The API stays the only data source; the browser never talks to the database.

## Tokens (defined once in the Tailwind theme)

| Token | Value |
|---|---|
| brand | #123F2A |
| primary | #16834A |
| deep | #0B2F20 |
| workspace | #F7F6F4 |
| surface | #FFFFFF |
| blush | #FCECEF |
| text | #17211B |
| muted | #66736B |
| border | #E6EAE6 |
| status-new | #DBEAFE |
| status-proposal | #FEF0CC |
| status-won | #D8F3E5 |
| status-lost | #FFE0E5 |
| waiting | #FFEDD5 |

Typography: Inter-style system font stack; page title 28 to 32px, table text 13 to 14px, KPI 28 to 36px. Radius and shadow: rounded-xl cards, soft shadow, 1px border.

## Component map

AppSidebar, AppHeader, PageHeader, StatCard, PipelineStageCard, PipelineBoard, LeadTable, LeadCard, LeadStatusBadge, LeadSourceBadge, WaitingBadge, LeadForm, LeadEditForm, SearchInput, FilterBar, EmptyState, LoadingState, ErrorState, ConfirmDialog (Lost reason dialog). `ActivityTimeline` and `LeadDetails` follow only where data exists (see below).

## Responsive

Breakpoints: below 640px mobile (drawer, stacked cards, one-column forms); 640 to 1024px tablet (two-column cards); above 1024px desktop (fixed sidebar, four KPI cards in a row).

## Assumptions & Open Questions

- Open questions: None.
- `ActivityTimeline` is not built in this version because no activity-feed endpoint exists. [assumption]
- Tooltip is not used in the first build. Stylelint runs with Tailwind at-rules allowed (`theme`, `apply`, `source`) so `make lint` stays clean. [assumption]
