# Security Design: u1-foundation

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (performance, security, scalability, reliability, observability and tech-stack decisions), `functional-spec.md`, `contract-summary.md`; answers Q1 and Q2 (both A). [Q1]

- NFR2.1: a global authentication guard denies by default; login and health are marked public. A roles guard checks the owner-only routes.
- NFR1.3: the token is signed with a secret read from the environment at start; the api refuses to start without it; it expires after 8 hours.
- NFR1.1 and NFR1.2: the user answer carries id, name, email and role only; a wrong email and a wrong password take the same path and give one 401 message.
- NFR3.1: a global validation pipe refuses unknown fields with 400 and lists every problem.
- NFR5.1: the secret and the seed password are read from environment variables; only `.env.example` with fake values is committed.
- NFR4.1: one exception filter and one response wrapper produce the one answer shape.

## Assumptions & Open Questions

- Open questions: None.

## Recorded risk

An unknown email skips the password comparison, so its answer is slightly faster than a wrong password. This small timing difference is accepted for this shop-sized system and recorded here. The token is signed and verified by a TokenService component.
