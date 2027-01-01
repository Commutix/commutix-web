# Commutix Web

Web client for Commutix built with React, TypeScript, Vite, Tailwind CSS, React Router, and TanStack Query. It supports browsing and searching trips, guest booking lookup, customer bookings and saved passengers, and staff trip and booking management.

## Prerequisites

- **Node.js** `20.19+` or `22.12+` (required by Vite 8)
- **npm** (bundled with Node.js)
- **Commutix Backend** running and reachable:
  - For local development and preview, the default proxy targets `http://127.0.0.1:8000`.
  - See `commutix-backend/README.md` for starting PostgreSQL, running migrations, and launching the FastAPI server with Uvicorn.

## Setup

Install dependencies from the lockfile:

```powershell
npm ci
```

Environment configuration is optional if you keep the default `/api` base URL (defined as a fallback in `src/shared/api/client.ts`). To override it locally, copy `.env.example` to `.env.local` (note that `.gitignore` ignores `*.local`, not `.env`):

```powershell
# PowerShell
Copy-Item .env.example .env.local
```

```bash
# macOS / Linux (Bash)
cp .env.example .env.local
```

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `/api` | Base URL for backend API requests (embedded into the bundle at build time). |

## Running in Development

1. Start the Commutix backend so it listens on `http://127.0.0.1:8000`.
2. Start the Vite dev server:
   ```powershell
   npm run dev
   ```
3. Open `http://localhost:5173`.

In development, Vite proxies requests from `/api` to `http://127.0.0.1:8000` and strips the `/api` prefix (configured in `vite.config.ts`). For example, `/api/trips` is forwarded to `http://127.0.0.1:8000/trips`.

## Building and Running for Production

### 1. Configure `VITE_API_BASE_URL`

Vite inlines `VITE_*` variables during `npm run build`, so configure the API URL **before** building:

- **Same-origin reverse proxy (recommended):** Keep the default `VITE_API_BASE_URL=/api` and configure your reverse proxy to strip `/api` and forward requests to the backend. This avoids cross-origin requests—`commutix-backend` does not currently configure CORS middleware.
- **Separate backend origin:** Set `VITE_API_BASE_URL` to your deployed backend URL (with no trailing slash required, as it is stripped automatically), and ensure the backend allows CORS from the web app's origin.

  ```powershell
  # PowerShell
  $env:VITE_API_BASE_URL="https://api.example.com"
  npm run build
  ```

  ```bash
  # macOS / Linux (Bash)
  VITE_API_BASE_URL=https://api.example.com npm run build
  ```

  Alternatively, place `VITE_API_BASE_URL=...` in `.env.production.local` before running `npm run build`.

### 2. Build the production bundle

```powershell
npm run build
```

This runs TypeScript project checks (`tsc -b`) followed by `vite build`, outputting static assets to `dist/`.

### 3. Preview the production build locally

To test the built `dist/` bundle on your machine before deploying:

```powershell
npm run preview
```

This serves `dist/` at `http://localhost:4173` and inherits the `/api` proxy to `http://127.0.0.1:8000` from `vite.config.ts` (so the backend must be running if you built with the default `/api`).

> **Note:** `vite preview` is intended for local verification only, not for serving live production traffic.

### 4. Serve `dist/` in production

Deploy the contents of `dist/` to any static file host or web server (e.g., Nginx, Caddy, or a CDN). Because routing uses `createBrowserRouter`, configure a **fallback to `index.html`** so direct loads and refreshes on routes like `/trips/:id`, `/bookings/lookup`, or `/staff/trips` work.

Minimal Nginx example (serving the app and proxying `/api` to the backend):

```nginx
server {
    listen 80;
    server_name example.com;
    root /path/to/commutix-web/dist;
    index index.html;

    location /api/ {
        proxy_pass http://127.0.0.1:8000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server on `http://localhost:5173` with HMR and `/api` proxy. |
| `npm run build` | Type-check (`tsc -b`) and build the production bundle into `dist/`. |
| `npm run preview` | Serve `dist/` locally on `http://localhost:4173` to verify the production build. |
| `npm run lint` | Run Oxlint across the project. |

## Project Structure

```text
src/
├── app/          # App root, router, and layout shell
├── features/
│   ├── auth/       # Login, registration, auth context, and protected routes
│   ├── bookings/   # Guest lookup, customer bookings, and staff booking management
│   ├── passengers/ # Saved passenger management
│   └── trips/      # Trip search, details, and staff trip management
└── shared/       # API client, error/token helpers, UI components, and formatters
```
