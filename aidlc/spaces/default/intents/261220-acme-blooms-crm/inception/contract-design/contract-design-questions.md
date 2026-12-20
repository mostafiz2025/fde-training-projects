# Contract Design: Questions

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `unit-of-work.md` and `unit-of-work-dependency.md`; `components.md`; `requirements.md` (NFR4, NFR8). [scope]

## Question 1

Which boundaries need a formal contract?

A. Two: (1) the REST API that u1-foundation, u2-leads and u3-dashboard expose to u4-web, written as the OpenAPI file `docs/openapi.yaml`; (2) the shared database schema (Prisma) that u1, u2 and u3 use. Calls between u2 and u1 inside the api are in-process and need no separate contract.
B. Only the REST API.
X. Other (please specify)

[Answer]: A

## Question 2

Who owns each contract and how are changes handled?

A. The api units own the OpenAPI file and the schema; u4-web only consumes. There is one version for this release; additive changes (new optional fields) are safe because the web ignores unknown fields; a breaking change needs the OpenAPI file and the web changed together.
X. Other (please specify)

[Answer]: A

## Question 3

What are the error, timeout and retry rules at the REST boundary?

A. Every answer uses one shape: `{success:true,data}` or `{success:false,error:{statusCode,message}}`; 400 invalid input, 401 no or expired token, 403 wrong role, 404 not found or not yours, 409 conflict (duplicate phone, closed lead). The web shows the message, has a Retry button for reads, and does not retry writes automatically.
X. Other (please specify)

[Answer]: A
