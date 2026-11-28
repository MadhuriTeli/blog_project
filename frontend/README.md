# Postly frontend

React 19 + TypeScript + Vite single-page application. All browser-facing application pages are rendered by React; FastAPI is consumed as a JSON API only.

## Structure

```text
src/
├── app/          # App composition, route configuration, lazy route loading
├── components/   # Shared layout and reusable UI
├── features/     # auth/, posts/, account/ domain UI
├── hooks/        # Reusable hooks
├── services/     # Typed HTTP transport and API client
├── contexts/     # Shared authentication/session state
├── types/        # API and domain TypeScript contracts
└── styles/       # Global CSS tokens and responsive styling
```

All requests pass through `services/api.ts`. Do not call `fetch` directly from components. The default API origin is same-origin `/api/v1`; Vite proxies `/api` and `/static` to the local FastAPI server.

## Commands

```bash
npm ci
npm run dev
npm run build
npm run preview
```

The production build is emitted to `dist/`. FastAPI serves the SPA and its hashed assets while reserving `/api/*`, `/static/*`, and `/health/*` for backend routes.
