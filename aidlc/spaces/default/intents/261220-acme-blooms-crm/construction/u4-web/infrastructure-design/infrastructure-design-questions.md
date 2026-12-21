# Infrastructure Design (u4-web): Questions

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-design/*.md`, `team-practices.md` (local Docker Compose only, no CI, no cloud). [scope]

## Question 1

Where does u4-web run and what does it need?

A. It runs in the `web` container of Docker Compose: a Node 22 image that installs the packages, builds the Next.js app with `npm run build` and serves it with `npm start` on port 3000 (published as WEB_PORT, default 3000). The browser calls the api at NEXT_PUBLIC_API_URL (default http://localhost:3001), which is fixed when the image is built, so a changed address needs a rebuild. The api allows the browser origin through its CORS setting (WEB_ORIGIN, or any origin when it is unset). The web container waits for a healthy api. No database, no migration and no secret.
X. Other (please specify)

[Answer]: A

## Question 2

What pipeline and monitoring apply?

A. The same as the other units: no CI workflow and no deploy step; `make install`, `make lint` and `make test` run by hand before a commit. Monitoring is the Compose health check of the web container (it fetches `/login` and must get a good answer within 5 seconds, 20 tries) and the container log; the browser has no monitoring of its own.
X. Other (please specify)

[Answer]: A
