# NFR Design (u2-leads): Questions

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (NFR-U2.1 to NFR-U2.5, NFR2.2, NFR2.4, NFR2.5, NFR3.2, NFR4.7, NFR5.2, NFR6.2, NFR10.1), `functional-design/rules.md`. [scope]

## Question 1

Which design patterns realize access control, validation, money and duplicate protection?

A. The global guard from the foundation unit protects every lead route; one lookup method returns the lead or answers 404 for a salesperson who does not own it and every read, edit, move and history call uses it; DTOs with the validation pipe refuse unknown fields; money is a Prisma Decimal turned into a string at the edge; the unique phone index is the last guard and its violation (P2002) is mapped to 409.
X. Other (please specify)

[Answer]: A

## Question 2

Which design realizes reliability, performance and observability?

A. A status move and an edit run inside one `prisma.$transaction` together with their history rows; the list reads one indexed query ordered newest first with no cache or paging; errors go through the foundation exception filter, which logs the status code and message and never logs passwords or phone numbers; the logical components are LeadsService, LeadRules (pure functions), PhoneNormalizer, LeadHistoryService and the Prisma client.
X. Other (please specify)

[Answer]: A
