# Engineering Standards

## General
- Keep modules cohesive and single-purpose; separate UI, HTTP transport, business rules, and persistence.
- Fix root causes; avoid compatibility layers unless they are explicitly temporary and documented.
- Preserve existing API behavior unless a versioned migration is planned.
- Keep secrets and production data out of source control and logs.

## Python / FastAPI
- Use Python 3.12+, type annotations, and Pydantic v2 schemas at every external API boundary.
- Keep endpoint handlers focused on HTTP concerns; put use-cases in `services/` and database access in `repositories/`.
- Use async SQLAlchemy sessions through FastAPI dependency injection; never share sessions across requests.
- Enforce authentication and resource ownership before mutations.
- Return explicit response schemas and appropriate status codes; do not expose ORM objects without response validation.
- Keep API routes versioned under `/api/v1`; legacy `/api` routes are temporary compatibility aliases.
- Store schema changes as Alembic migrations. Never use `create_all()` as a production migration strategy.
- Configure settings through environment variables; validate secrets and production configuration before deployment.
- Use structured application logging; do not log credentials, access tokens, reset tokens, or personal data.

## TypeScript / React
- Keep TypeScript strict and avoid `any`; model API contracts in `src/types/`.
- Keep network transport in `src/services/api.ts`; feature-specific API operations belong with their feature.
- Organize screens and domain behavior under `src/features/`; shared UI belongs under `src/components/`.
- Keep routing and app composition under `src/app/`; authentication state belongs under `src/contexts/` and reusable hooks under `src/hooks/`.
- Handle loading, empty, error, and success states for asynchronous operations.
- Use React Router for browser navigation and accessible labels, focus states, and semantic HTML.
- Lazy-load route-level features where it improves initial bundle size.
- Pin frontend dependencies and commit `package-lock.json`; use `npm ci` in CI and Docker.

## Styling
- Use the CSS custom properties in `frontend/src/styles/global.css`; avoid hardcoded color values in component styles.
- Preserve the dark-only design system, responsive behavior, visible keyboard focus, and accessible contrast.
- Use Lucide React stroke icons consistently.

## API / Security
- Validate input before business logic and enforce ownership at the service boundary.
- Use HTTPS in production, strong unique secrets, least-privilege object-storage credentials, and a restricted database account.
- Keep CORS disabled for same-origin deployments; explicitly allow trusted origins only if the API is deployed separately.
- Apply rate limiting at the edge/API gateway for authentication and password-reset endpoints before public production exposure.
- Review token storage and move to secure HttpOnly cookies with CSRF protection before treating browser authentication as hardened against XSS.
- Use generic password-reset responses to avoid account enumeration; store only hashed reset tokens and expire them.

## Data and Storage
- Use SQLAlchemy models and Alembic migrations for relational data.
- Store uploaded media in object storage; validate file type and size and avoid trusting client filenames.
- Back up the database and object storage and test restoration procedures.

## Testing and Delivery
- Add regression tests for API contracts, authorization, validation, and error paths.
- Run `uv run pytest`, `npm ci && npm run build`, and Alembic migration checks before release.
- CI must run frontend and backend checks on every pull request.
- Run the application as a non-root user and keep runtime images free of development dependencies.
- Use readiness/liveness endpoints and production monitoring for deployed services.

## Repository Layout
- `backend/app/api/` — versioned FastAPI route composition and endpoint adapters.
- `backend/app/core/` — settings, security, and cross-cutting application concerns.
- `backend/app/models/` — SQLAlchemy ORM entities.
- `backend/app/schemas/` — Pydantic request and response contracts.
- `backend/app/services/` — business use-cases and orchestration.
- `backend/app/repositories/` — persistence queries and database operations.
- `backend/app/db/` — session management and Alembic migrations.
- `frontend/src/app/` — application bootstrap, routing, and route-level composition.
- `frontend/src/components/` — shared visual components and layout.
- `frontend/src/features/` — domain-oriented UI and feature workflows.
- `frontend/src/services/` — shared HTTP client and transport concerns.
- `frontend/src/contexts/`, `hooks/`, `types/`, `styles/` — shared state, hooks, contracts, and styling.
- `tests/` — backend integration and regression tests.
- `infrastructure/` — local/production container orchestration and deployment assets.
