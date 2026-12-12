# Story Generation Plan

Plan approved: 2026-12-11T11:10:54Z

## Steps

- [x] Generate personas.md with the three roles
- [x] Generate epics.md grouping the approved requirements
- [x] Generate stories.md with user stories following INVEST (independent, negotiable, valuable, estimable, small, testable)
- [x] Give every story Given / When / Then acceptance criteria
- [x] Map each story to its persona, epic and requirements
- [x] Check that every functional requirement and every incident is covered
- [ ] Generate the QA checkpoints, one or more for every acceptance criterion

## Ways to organise stories

| Approach | Benefit | Drawback |
|---|---|---|
| Epic-based | Matches `epics.md`; easy to trace to requirements | One persona's stories are spread out |
| Persona-based | Shows each user's whole experience | Shared actions such as applying repeat for three personas |
| User-journey-based | Follows the flows in the PRD | Rules such as access control fit no single journey |

## Question 1
How should the user stories be organised?
(User story gula kivabe sajabo?)

A) By the six epics, with the persona named in each story (Recommended: matches the brief)

B) By persona

C) By user journey

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 2
How large should each story be?
(Protita story koto boro hobe?)

A) One story for each user action, about 12 to 15 stories (Recommended: small and easy to test)

B) One story for each epic, 6 larger stories

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 3
The SRS already has 42 acceptance criteria. How should the stories use them?
(SRS-er 42 ta acceptance criteria story-te kivabe use korbo?)

A) Reuse them with the same IDs, each placed in exactly one story (Recommended: nothing new is invented and tracing stays simple)

B) Write new, shorter criteria for each story that point back to the SRS

X) Other (please describe after [Answer]: tag below)

[Answer]: A
