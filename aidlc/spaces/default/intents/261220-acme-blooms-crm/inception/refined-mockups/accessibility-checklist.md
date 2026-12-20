# Accessibility Checklist (WCAG 2.1 AA)

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `acme-blooms-crm-design.md` section 15; answer Q4. [Q4]

| # | Check | Applies to |
|---|---|---|
| 1 | Every status, source and Waiting badge carries a text label; colour is never the only signal. | Badges |
| 2 | Text and badge contrast is at least 4.5 to 1 (dark text on pastel backgrounds). | All screens |
| 3 | Every input has a visible label and an associated error message. | Forms |
| 4 | Keyboard: all controls reachable in order, visible focus ring, dialogs trap focus and close with Escape. | Shell, dialogs, menus |
| 5 | One `h1` per page and ordered headings; sidebar is a `nav` with an accessible name; current page has `aria-current`. | Shell |
| 6 | Touch targets are at least 40px high. | Mobile |
| 7 | Loading, error and toast messages use `role="status"` or `role="alert"`. | State components |
| 8 | Layout works at 320px wide without losing content; tables scroll or become cards. | Lists |
| 9 | Icons that carry meaning have a text label; decorative icons use `aria-hidden`. | Lucide icons |

## Assumptions & Open Questions

- Open questions: None.
- The checklist is verified by reading the built pages and running lint, not by an automated accessibility audit. [assumption]
