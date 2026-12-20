# Refined Mockups: Questions

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- Design specification provided by the person: `acme-blooms-crm-design.md` (repository root). [Q1]
- `stories.md`, `requirements.md` (FR1 to FR17, NFR1 to NFR10).

The person said "eirokom design hobe" (the design will be like this) and handed over the design specification. Questions 1 to 5 are answered from that specification; question 6 needs the person's decision because the specification and the existing frontend differ.

## Question 1

How should the screens be laid out (shell, pages, navigation)?

A. As in the specification: green sidebar (Dashboard, Leads, Pipeline, Users for owner only), top bar with search, dashboard with KPI cards, pipeline overview, recent activity and recent leads, a Leads page, a lead detail page with edit and status actions, and a Pipeline page.
B. Keep the current simple pages and only restyle them.
X. Other (please specify)

[Answer]: A

## Question 2

Which interaction patterns apply (status change, edit, create)?

A. As in the specification: create and edit as forms with field-level errors and duplicate-phone errors from the API; status changes as a separate action offering only valid next steps, with a required reason for Lost; a status action menu on the Pipeline page instead of drag and drop.
B. Drag and drop on the Pipeline page.
X. Other (please specify)

[Answer]: A

## Question 3

Which states must each data screen handle?

A. As in specification section 17: loading, empty, error with retry, success feedback, permission (not found for another salesperson's lead), validation, and session expired.
X. Other (please specify)

[Answer]: A

## Question 4

Which accessibility level and responsive behaviour?

A. WCAG 2.1 AA, visible focus, text labels on every status badge (never colour alone), touch-friendly controls; desktop with sidebar, tablet with two-column cards, mobile with drawer navigation and stacked cards.
X. Other (please specify)

[Answer]: A

## Question 5

Which visual system?

A. The colour tokens, typography and badge treatments of the specification, centralised as design tokens (CSS custom properties).
X. Other (please specify)

[Answer]: A

## Question 6

The specification names Tailwind CSS, shadcn/ui and Lucide. The existing frontend uses plain CSS with stylelint, and the project must submit within hours. What should the design mapping say?

A. Map every component to a plain-CSS component with CSS custom property tokens (no new dependencies), and list Tailwind/shadcn as a mapping note for later.
B. Move the frontend to Tailwind and shadcn/ui now.
X. Other (please specify)

[Answer]: X. The design must be followed exactly, including Tailwind CSS, shadcn/ui style components and Lucide icons (the person said: "ami je design disi same hote hobe").
