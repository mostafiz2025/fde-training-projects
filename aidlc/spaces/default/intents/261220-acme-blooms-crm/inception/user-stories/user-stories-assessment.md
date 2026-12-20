# User Stories Assessment

## Decision

Execute.

## Rationale

The CRM has two kinds of users (the shop owner and salespeople) who see different data and can do different things. It also has real business rules (phone duplicates, a short pipeline, closed leads, a Waiting mark, editing with an audit trail). Stories with Given/When/Then checks give each rule a test that is named after the rule, which the team practices ask for.

## Factors considered

- Project type: new web application with a screen and an API (greenfield).
- User-facing scope: login, dashboard, lead list and search, create lead, lead details with edit, status moves and histories.
- Personas: two (Owner, Salesperson).
- Complexity signals: role-based access, one transaction per change plus history row, money as a decimal, a 7-day time rule.
- Cross-team work: none (solo project).

## Where stories add the most value

- The pipeline and closed-lead rules (FR5 to FR8).
- Duplicate phone prevention in create and edit (FR3, FR4, FR16).
- Role and ownership rules (FR11, FR14, FR16).
- The Waiting boundary (FR12).
