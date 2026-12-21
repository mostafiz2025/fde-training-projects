# Infrastructure Specification: u4-web

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-design/*.md` (security, reliability, observability, logical components), `team-practices.md`; answers Q1 and Q2 (both A). [Q1]
- `functional-spec.md` (workflows W1 to W5, the screens) needs only the web container, the api and the database named below. [scope]

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Compute model | The `web` container of Docker Compose: Node 22, `npm run build` at image build, `npm start` on port 3000 | One process serves the pages |
| Networking | Published as WEB_PORT (default 3000); the browser calls the api at NEXT_PUBLIC_API_URL (default http://localhost:3001) | The browser, not the container, reaches the api |
| Storage | None; the session lives in the browser local storage | The unit stores nothing |
| Environments | One: local | No cloud, no staging |
| Infrastructure as code | `docker-compose.yml` and `frontend/Dockerfile`, finished by u5-platform | Reproducible start |
| Sizing | One web container | About 10 users |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| web container | compute | NEXT_PUBLIC_API_URL is a build argument, fixed when the image is built, so a changed address needs a rebuild; it starts after the api is healthy | No secret, no database, no migration |
| api container | dependency | The u1 image; CORS allows the origins in WEB_ORIGIN (comma separated, no spaces), or any origin when it is unset; docker-compose.yml does not pass WEB_ORIGIN to the api, so under Compose every origin is allowed | Changing API_PORT also needs the same change in NEXT_PUBLIC_API_URL and a rebuild of the web image; a stopped api or a wrong address shows Cannot reach the server |

No cache, queue, search service, CDN, DNS or load balancer is used.

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| api (REST) | u1-foundation, u2-leads, u3-dashboard | u4-web | The browser calls it with the token; no direct database access |
| docker-compose.yml | u5-platform | u4-web | The web service entry |

## Assumptions & Open Questions

- Open questions: None.
