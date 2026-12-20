# Security Requirements: u1-foundation

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `functional-design/rules.md`; answers Q1 to Q3 (all A). [Q1]

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR1.1 | Passwords are stored only as bcrypt hashes and no answer contains password data | A test reads the user list and finds no password field |
| NFR1.2 | A wrong email and a wrong password give the same 401 message | One test per case compares the messages |
| NFR1.3 | The token is signed with a secret from the environment and lasts 8 hours | A token older than 8 hours is refused |
| NFR2.1 | A global guard protects every route except login and health; owner-only routes check the role | A request without a token gets 401; a salesperson on the user list gets 403 |
| NFR3.1 | Bodies are validated and unknown fields are refused with 400 | A body with an extra field gets 400 |
| NFR5.1 | The signing secret and the seed password come from environment variables; only `.env.example` with fake values is committed | A search of the repository finds no real secret |

## Assumptions & Open Questions

- Open questions: None.

## Response shape

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR4.1 | Every answer is `{success:true,data}` or `{success:false,error:{statusCode,message}}` | A test checks one success and one failure answer for exactly these keys |
