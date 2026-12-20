# Entities: u1-foundation

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `unit-of-work.md` (U1 u1-foundation: schema, Auth, Users, response shape). [scope]
- `components.md` (UsersComponent owns User), `requirements.md` FR1, FR14, NFR1. [scope]
- [Q1] to [Q3] answered A.

```yaml
entities:
  - name: User
    description: A person who can sign in, an owner or a salesperson. Created only by seed data.
    attributes:
      - { name: id, type: identifier, required: true, unique: true }
      - { name: name, type: text, required: true }
      - { name: email, type: text, required: true, unique: true }
      - { name: passwordHash, type: text, required: true, constraints: "never returned in any answer" }
      - { name: role, type: choice, required: true, allowed_values: [OWNER, SALESPERSON] }
      - { name: createdAt, type: timestamp, required: true, default: "now" }
    constraints:
      - email is unique
    relationships:
      - "one User is assigned many Leads (owned by the leads unit)"
      - "one User makes many history and edit rows (owned by the leads unit)"
```

A User is a person with a role. The password is stored only as a hash. The answer to a client carries id, name, email and role only.

## Assumptions & Open Questions

- Open questions: None.
