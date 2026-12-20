# NFR Design (u3-dashboard): Questions

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (NFR-U3.1 to NFR6.3), `functional-design/rules.md`. [scope]

## Question 1

Which design patterns realize access control, exact money and read-only behavior?

A. The global guard from the foundation unit protects both routes; one place builds the scope filter (all leads for the owner, the person's own leads for a salesperson) and both the stats and the activity use it; the stats come from one grouped database query whose sum is turned into an exact decimal string with two places; the module calls only read methods of the database client.
X. Other (please specify)

[Answer]: A

## Question 2

Which design realizes reliability, performance and observability?

A. The stats are one `groupBy` query and the activity is two ordered queries of at most 10 rows run together and merged in memory; no cache and no paging; any database error is not caught and reaches the foundation exception filter, which answers the standard 500 shape and logs the stack; the logical components are DashboardController, DashboardService, the scope filter and the Prisma client.
X. Other (please specify)

[Answer]: A
