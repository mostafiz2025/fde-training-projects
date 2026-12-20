# Unit Dependencies

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `unit-of-work.md` and [Q2] strict dependencies only.

## Dependency graph

```mermaid
graph TD
  U2[u2-leads] --> U1[u1-foundation]
  U3[u3-dashboard] --> U1
  U3 --> U2
  U4[u4-web] --> U1
  U4 --> U2
  U4 --> U3
  U5[u5-platform] --> U1
  U5 --> U2
  U5 --> U3
  U5 --> U4
```

Text fallback: u2-leads depends on u1-foundation; u3-dashboard depends on u1-foundation and u2-leads; u4-web depends on u1, u2 and u3; u5-platform depends on all four.

```yaml
units:
  - name: u1-foundation
    kind: service
    repos: [backend]
    depends_on: []
  - name: u2-leads
    kind: service
    repos: [backend]
    depends_on: [u1-foundation]
  - name: u3-dashboard
    kind: service
    repos: [backend]
    depends_on: [u1-foundation, u2-leads]
  - name: u4-web
    kind: ui
    repos: [frontend]
    depends_on: [u1-foundation, u2-leads, u3-dashboard]
  - name: u5-platform
    kind: packaging
    repos: [., docs]
    depends_on: [u1-foundation, u2-leads, u3-dashboard, u4-web]
```

## Integration points

- u2-leads writes history rows in one database transaction with each change (ADR-002) and checks the assignee through u1-foundation's users.
- u3-dashboard reads leads, history rows and edit rows written by u2-leads.
- u4-web calls the REST endpoints of u1, u2 and u3 with the token from login.
- u5-platform starts the api image, the web image and the database together.

## Parallel work

No two units are independent of each other except where the graph shows no path: u3-dashboard reads what u2-leads writes, so it comes after it. Build order is chosen in Delivery Planning, not here.

## Assumptions & Open Questions

- Open questions: None.
