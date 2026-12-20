# Functional Design (u1-foundation): Questions

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `unit-of-work.md` (U1), `stories.md` (US1.1, US1.2, US7.5), `requirements.md` (FR1, FR14, NFR1, NFR4), `components.md`, `contract-summary.md`. [scope]

## Question 1

How should login and the token behave?

A. Email and password are checked against the stored password hash; a wrong email or wrong password gives the same 401 message ("Invalid email or password") so an attacker cannot tell which one was wrong; the token lasts 8 hours; an expired or missing token gives 401; the password hash is never returned.
X. Other (please specify)

[Answer]: A

## Question 2

How should roles and the user list behave?

A. Two roles, OWNER and SALESPERSON. Only the owner may list users (a salesperson gets 403); the list shows id, name, email and role only. Users exist only through seed data; there is no sign-up.
X. Other (please specify)

[Answer]: A

## Question 3

What shape do all answers and errors take?

A. Success is `{success:true,data}`; failure is `{success:false,error:{statusCode,message}}`; validation errors list every problem in `message`; unknown fields in a body are refused with 400.
X. Other (please specify)

[Answer]: A
