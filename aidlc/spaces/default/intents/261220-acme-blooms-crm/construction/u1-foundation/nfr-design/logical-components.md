# Logical Components: u1-foundation

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (performance, security, scalability, reliability, observability and tech-stack decisions), `functional-spec.md`, `contract-summary.md`; answers Q1 and Q2 (both A). [Q1]

| Component | Role | Failure domain |
|---|---|---|
| AuthGuard | Denies by default, checks the token | The api process |
| RolesGuard | Checks owner-only routes | The api process |
| ValidationPipe | Refuses unknown or invalid fields | The api process |
| ExceptionFilter | Logs and shapes every error | The api process |
| ResponseWrapper | Shapes every success | The api process |
| HealthCheck | Queries the database for `/health` | The api and database |
| PasswordHasher | bcrypt cost 10 | The api process |

All components live in one api container; the only shared resource is the PostgreSQL database. A failure of the database is shown by `/health` and stops the api from being reported healthy.

## Assumptions & Open Questions

- Open questions: None.
