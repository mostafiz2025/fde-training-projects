# Functional Specification: u1-foundation

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `entities.md`, `rules.md`, `contract-summary.md` (C1, C3). [scope]

## Workflow W1 Log in

1. The person sends email and password.
2. The system finds the user by email; if none, refuse as BR1.2.
3. The system compares the password with the stored hash; if different, refuse as BR1.2.
4. The system issues a token valid for 8 hours and returns it with id, name, email and role (BR1.1).

## Workflow W2 Check every request

1. A request arrives at any route except login and health.
2. The system reads the token; if missing, invalid or expired, answer 401 (BR1.3).
3. If the route is owner-only and the role is SALESPERSON, answer 403 (BR1.4).
4. Otherwise the request continues to its unit.

## Workflow W3 List users (owner)

1. The owner asks for users; the system returns id, name, email and role of every user (BR1.4).

## Session state

A person is either signed out, or signed in with a token that expires after 8 hours and returns them to signed out.

## ER view

```mermaid
erDiagram
  USER {
    id identifier
    name text
    email text
    role choice
  }
```

## Rules summary

See `rules.md`: BR1.1 to BR1.6.

## Assumptions & Open Questions

- Open questions: None.
