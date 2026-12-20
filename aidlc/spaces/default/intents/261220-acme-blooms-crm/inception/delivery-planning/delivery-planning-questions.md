# Delivery Planning: Questions

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `unit-of-work.md`, `unit-of-work-dependency.md`, `contract-summary.md`, `team-practices.md` (walking skeleton, test-after). [scope]

A Bolt is one build pass over a piece of the work, ending in something that runs.

## Question 1

What should be built first?

A. A thin end-to-end slice first (the walking skeleton: login works and one lead can be created and listed), then the rest by value: u1-foundation, then u2-leads, then u3-dashboard, u4-web and u5-platform last.
B. The riskiest part first (phone and pipeline rules), then the rest.
X. Other (please specify)

[Answer]: A

## Question 2

How big is one Bolt and can Bolts run at the same time?

A. One Bolt per Unit of Work (five Bolts), built one after another by one AI developer, each ending with its tests passing; the plan follows the dependency graph.
X. Other (please specify)

[Answer]: A

## Question 3

Is anything outside the team going to hold us up, and what worries you most?

A. Nothing external: all work is on one machine with Docker. The main worry is time, so the phone and pipeline rules (u2-leads) are tackled before screens.
X. Other (please specify)

[Answer]: A
