# NFR Requirements (u4-web): Questions

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10, `functional-design/rules.md` (BR4.1 to BR4.13), `team-practices.md`. [scope]

## Question 1

What performance, usability and device targets apply to the screens?

A. A small shop (about 10 users): each screen shows its first content within 2 seconds on a laptop against the local stack; every data screen shows a loading, empty or error state as BR4.11 says (with its known gaps); the layout switches to the small-screen style at 640 pixels and the sidebar becomes a drawer; the small-screen layout was not checked in a real browser during this work and is stated as such.
X. Other (please specify)

[Answer]: A

## Question 2

What security requirements apply?

A. The browser keeps the token in local storage (a known trade-off: script injected into the page could read it; nothing in the screens renders server text as HTML, so React escapes it); a rejected token returns the person to login; hiding Users is only a convenience, the server enforces every role rule; amounts are strings from the server and never added up in the browser; the API address comes from an environment variable and no secret is in git.
X. Other (please specify)

[Answer]: A

## Question 3

What reliability, test and stack requirements apply?

A. When the server cannot be reached the screen shows "Cannot reach the server" with a Retry button where one exists; the stack is Next.js 15, React 19, TypeScript strict, Tailwind v4; the shared helpers in `lib/` are unit tested with Vitest with an 80% line floor, while the page components have no automated test and are checked by the type checker and the linters only; `make lint` reports nothing.
X. Other (please specify)

[Answer]: A
