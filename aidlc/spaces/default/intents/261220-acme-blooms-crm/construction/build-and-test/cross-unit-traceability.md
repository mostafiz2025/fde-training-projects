# Cross-Unit Traceability

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- Output of the traceability check for this stage over all five units. [scope]

## Verdict

Pass: yes. Uncovered: none. Handed off with no builder: none.

## Coverage

| ID | Result | Owning unit and target file |
|---|---|---|
| FR1 | covered | through AC1.1.1, AC1.1.2 |
| FR2 | covered | through AC2.1.1, AC2.1.2 |
| FR3.1 | covered | through AC2.3.1, AC2.3.2, AC2.3.3, AC2.3.4 |
| FR3.2 | covered | through AC2.3.1, AC2.3.2, AC2.3.3, AC2.3.4 |
| FR4 | covered | through AC2.4.1, AC2.4.2 |
| FR5 | covered | through AC4.1.1 |
| FR6 | covered | through AC4.3.1, AC4.3.2 |
| FR7 | covered | through AC4.5.1, AC4.5.2 |
| FR8 | covered | through AC4.6.1, AC4.6.2, AC4.6.3 |
| FR9 | covered | through AC4.7.1 |
| FR10 | covered | through AC5.1.1, AC5.1.2, AC5.1.3, AC5.1.4 |
| FR11 | covered | through AC1.3.1, AC1.3.2, AC1.3.3 |
| FR12 | covered | through AC5.2.1, AC5.2.2, AC5.2.3, AC5.2.4, AC5.2.5 |
| FR13 | covered | through AC6.1.1, AC6.1.2 |
| FR14 | covered | through AC1.2.1, AC1.2.2 |
| FR15 | covered | through AC1.3.1, AC1.3.2, AC1.3.3 |
| FR16.1 | covered | through AC3.3.1, AC3.3.2, AC3.3.3 |
| FR16.2 | covered | through AC3.1.1, AC3.1.2, AC3.1.3, AC3.1.4 |
| FR17 | covered | through AC3.5.1, AC3.5.2, AC3.5.3 |
| NFR1 | covered | through u1-foundation: NFR1.1, u1-foundation: NFR1.2, u1-foundation: NFR1.3 |
| NFR2 | covered | through u1-foundation: NFR2.1, u2-leads: NFR2.4, u2-leads: NFR2.2, u2-leads: NFR2.5, u3-dashboard: NFR2.6, u4-web: NFR2.7 |
| NFR3 | covered | through u1-foundation: NFR3.1, u2-leads: NFR3.2 |
| NFR4 | covered | through u1-foundation: NFR4.2, u1-foundation: NFR4.3, u1-foundation: NFR4.1, u2-leads: NFR4.7, u3-dashboard: NFR4.8, u4-web: NFR4.9 |
| NFR5 | covered | through u1-foundation: NFR5.1, u2-leads: NFR5.2, u3-dashboard: NFR5.3, u4-web: NFR5.4, u5-platform: NFR5.5 |
| NFR6 | covered | through u2-leads: NFR6.2, u3-dashboard: NFR6.3, u4-web: NFR6.4, u5-platform: NFR6.5 |
| NFR7 | covered | through u1-foundation: NFR7.2, u1-foundation: NFR7.1, u1-foundation: NFR7.3, u5-platform: NFR7.1 |
| NFR8 | covered | through u5-platform: NFR8.1 |
| NFR9 | covered | through u4-web: NFR9.1 |
| NFR10 | covered | through u2-leads: NFR10.1, u3-dashboard: NFR10.2, u4-web: NFR10.3 |
| AC1.1.1 | covered | u1-foundation: backend/src/auth/auth.service.ts; u4-web: frontend/app/login/page.tsx |
| AC1.1.2 | covered | u1-foundation: backend/src/auth/auth.service.ts; u4-web: frontend/app/login/page.tsx |
| AC1.2.1 | covered | u1-foundation: backend/src/users/users.service.ts; u4-web: frontend/components/Shell.tsx |
| AC1.2.2 | covered | u1-foundation: backend/src/common/roles.guard.ts; u4-web: frontend/components/Shell.tsx |
| AC1.3.1 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/[id]/page.tsx |
| AC1.3.2 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/[id]/page.tsx |
| AC1.3.3 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/[id]/page.tsx |
| AC2.1.1 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/new/page.tsx |
| AC2.1.2 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/new/page.tsx |
| AC2.2.1 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/new/page.tsx |
| AC2.2.2 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/new/page.tsx |
| AC2.3.1 | covered | u2-leads: backend/src/common/phone.ts; u4-web: frontend/app/leads/new/page.tsx |
| AC2.3.2 | covered | u2-leads: backend/src/common/phone.ts; u4-web: frontend/app/leads/new/page.tsx |
| AC2.3.3 | covered | u2-leads: backend/src/common/phone.ts; u4-web: frontend/app/leads/new/page.tsx |
| AC2.3.4 | covered | u2-leads: backend/src/common/phone.ts; u4-web: frontend/app/leads/new/page.tsx |
| AC2.4.1 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/new/page.tsx |
| AC2.4.2 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/new/page.tsx |
| AC2.5.1 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/[id]/page.tsx |
| AC3.1.1 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/[id]/page.tsx |
| AC3.1.2 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/[id]/page.tsx |
| AC3.1.3 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/[id]/page.tsx |
| AC3.1.4 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/[id]/page.tsx |
| AC3.2.1 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/new/page.tsx |
| AC3.2.2 | covered | u2-leads: backend/src/common/phone.ts; u4-web: frontend/app/leads/new/page.tsx |
| AC3.2.3 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/new/page.tsx |
| AC3.3.1 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/[id]/page.tsx |
| AC3.3.2 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/[id]/page.tsx |
| AC3.3.3 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/[id]/page.tsx |
| AC3.4.1 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/[id]/page.tsx |
| AC3.4.2 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/[id]/page.tsx |
| AC3.5.1 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/[id]/page.tsx |
| AC3.5.2 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/[id]/page.tsx |
| AC3.5.3 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/[id]/page.tsx |
| AC4.1.1 | covered | u2-leads: backend/src/leads/lead-rules.ts; u4-web: frontend/lib/leads.ts |
| AC4.2.1 | covered | u2-leads: backend/src/leads/lead-rules.ts; u4-web: frontend/lib/leads.ts |
| AC4.3.1 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/lib/leads.ts |
| AC4.3.2 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/lib/leads.ts |
| AC4.4.1 | covered | u2-leads: backend/src/leads/lead-rules.ts; u4-web: frontend/lib/leads.ts |
| AC4.4.2 | covered | u2-leads: backend/src/leads/lead-rules.ts; u4-web: frontend/lib/leads.ts |
| AC4.4.3 | covered | u2-leads: backend/src/leads/lead-rules.ts; u4-web: frontend/lib/leads.ts |
| AC4.5.1 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/[id]/page.tsx |
| AC4.5.2 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/[id]/page.tsx |
| AC4.6.1 | covered | u2-leads: backend/src/lead-history/lead-history.service.ts; u4-web: frontend/app/leads/[id]/page.tsx |
| AC4.6.2 | covered | u2-leads: backend/src/lead-history/lead-history.service.ts; u4-web: frontend/app/leads/[id]/page.tsx |
| AC4.6.3 | covered | u2-leads: backend/src/lead-history/lead-history.service.ts; u4-web: frontend/app/leads/[id]/page.tsx |
| AC4.7.1 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/[id]/page.tsx |
| AC5.1.1 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/page.tsx |
| AC5.1.2 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/page.tsx |
| AC5.1.3 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/page.tsx |
| AC5.1.4 | covered | u2-leads: backend/src/leads/leads.service.ts; u4-web: frontend/app/leads/page.tsx |
| AC5.2.1 | covered | u2-leads: backend/src/leads/lead-rules.ts; u4-web: frontend/app/leads/[id]/page.tsx |
| AC5.2.2 | covered | u2-leads: backend/src/leads/lead-rules.ts; u4-web: frontend/app/leads/[id]/page.tsx |
| AC5.2.3 | covered | u2-leads: backend/src/leads/lead-rules.ts; u4-web: frontend/app/leads/[id]/page.tsx |
| AC5.2.4 | covered | u2-leads: backend/src/leads/lead-rules.ts; u4-web: frontend/app/leads/[id]/page.tsx |
| AC5.2.5 | covered | u2-leads: backend/src/leads/lead-rules.ts; u4-web: frontend/app/leads/[id]/page.tsx |
| AC6.1.1 | covered | u3-dashboard: backend/src/dashboard/dashboard.service.ts; u4-web: frontend/app/dashboard/page.tsx |
| AC6.1.2 | covered | u3-dashboard: backend/src/dashboard/dashboard.service.ts; u4-web: frontend/lib/leads.ts |
| AC6.2.1 | covered | u3-dashboard: backend/src/dashboard/dashboard.service.ts; u4-web: frontend/app/dashboard/page.tsx |
| AC7.1.1 | covered | u5-platform: docker-compose.yml |
| AC7.2.1 | covered | u5-platform: Makefile |
| AC7.3.1 | covered | u5-platform: backend/prisma/seed.ts |
| AC7.3.2 | covered | u5-platform: .env.example |
| AC7.4.1 | covered | u5-platform: docs/openapi.yaml |
| AC7.5.1 | covered | u1-foundation: backend/src/common/response.interceptor.ts |
| AC7.6.1 | covered | u4-web: frontend/app/globals.css |

## Assumptions & Open Questions

- Open questions: None.
