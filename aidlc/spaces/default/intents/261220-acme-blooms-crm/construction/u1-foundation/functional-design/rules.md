# Business Rules: u1-foundation

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` FR1, FR14, NFR1, NFR4; `stories.md` US1.1, US1.2, US7.5. [scope]
- [Q1] login and token; [Q2] roles and user list; [Q3] answer shape.

```yaml
rules:
  - id: BR1.1
    statement: A user with the right email and password receives a token and their role.
    category: authorization
    applies_to: login
    trigger: login request
    logic: "IF the email (compared without regard to letter case and surrounding spaces) exists AND the password matches the stored hash THEN return the token and the user (id, name, email, role)"
    violation: not applicable
    source: FR1
  - id: BR1.2
    statement: A wrong email or a wrong password is refused with the same message.
    category: authorization
    applies_to: login
    trigger: login request
    logic: "IF the email is unknown OR the password does not match THEN answer 401 'Invalid email or password' and give no token"
    violation: 401
    source: FR1
  - id: BR1.3
    statement: The token lasts 8 hours; a missing, invalid or expired token is refused.
    category: authorization
    applies_to: every route except login and health
    trigger: any request
    logic: "IF the token is missing, invalid or older than 8 hours THEN answer 401"
    violation: 401
    source: NFR1
  - id: BR1.4
    statement: Only the owner lists users, and the list never shows password data.
    category: authorization
    applies_to: user list
    trigger: user list request
    logic: "IF the route is owner-only and the role is SALESPERSON THEN answer 403; ELSE return id, name, email and role only"
    violation: 403
    source: FR14
  - id: BR1.5
    statement: Every answer has one shape.
    category: policy
    applies_to: every endpoint
    trigger: any response
    logic: "Success is {success:true,data}; failure is {success:false,error:{statusCode,message}}"
    violation: not applicable
    source: NFR4
  - id: BR1.6
    statement: A body with unknown or invalid fields is refused and every problem is listed.
    category: validation
    applies_to: every request body
    trigger: request with a body
    logic: "IF a field is unknown or invalid THEN answer 400 and list all problems in message"
    violation: 400
    source: NFR3
```

| Rule | Summary |
|---|---|
| BR1.1 | Right credentials give a token and the role |
| BR1.2 | Wrong credentials: one 401 message |
| BR1.3 | 8-hour token, otherwise 401 |
| BR1.4 | Owner-only user list, no password data |
| BR1.5 | One answer shape |
| BR1.6 | Unknown or invalid fields: 400 |

## Assumptions & Open Questions

- Open questions: None.
