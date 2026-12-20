<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
- 2026-12-20T00:00:00Z — Interpretations: treated the person's course constraints as proposals except no-Co-Authored-By and no-secrets, which they stated as hard rules.
- 2026-12-20T00:00:00Z — Tradeoffs: proposed test-after (org default) but flagged tdd/bdd as plausible given the well-defined business rules.
- 2026-12-20T00:00:00Z — Open questions: PR vs direct push; skeleton yes/no; coverage floor; CI workflow wanted; migration and seed execution; local-only deployment confirmation.
- 2026-12-20T14:02:04Z — Interpretations: all six interview answers were A; converted every "Proposal (confirm)" into an affirmed statement in team-practices.md.
- 2026-12-20T14:02:04Z — Tradeoffs: kept discovered-rules.md limited to the two person-stated hard constraints (no Co-Authored-By, no secrets in git); other items stay as practices, not Mandated/Forbidden.
