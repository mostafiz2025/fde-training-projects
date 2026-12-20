# NFR Design (u1-foundation): Questions

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (NFR1.1 to NFR7.5), `functional-design/rules.md`. [scope]

## Question 1

Which design patterns realize security and the one response shape?

A. A global authentication guard and a roles guard (default-deny; login and health marked public); a global validation pipe that refuses unknown fields; one exception filter and one response wrapper that produce the answer shape; bcrypt cost 10; the signing secret read from the environment at start, and the api refuses to start without it.
X. Other (please specify)

[Answer]: A

## Question 2

Which design realizes reliability, performance and observability?

A. The api container waits for the database health check, applies migrations and then optionally seeds on start; `/health` runs a trivial database query; the exception filter logs the status code and message of every failed request; no cache or queue is needed at this scale, and the logical components are Guard, RolesGuard, ValidationPipe, ExceptionFilter, ResponseWrapper, HealthCheck and PasswordHasher.
X. Other (please specify)

[Answer]: A
