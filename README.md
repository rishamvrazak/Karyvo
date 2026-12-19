# Karyvo — Smart Resume Builder

*Build your career. Make your mark.*

Karyvo is a full-stack resume builder built with React, Vite, Tailwind CSS v4, and Node.js/Express.

## Features

- **8 Distinct Resume Templates**: Modern, Minimal, Professional, Executive, Creative, Technical, Academic, and Compact.
- **Drag-and-Drop Section Reordering**: Reorder sections on desktop and mobile (`@dnd-kit`), synced with live preview and PDF export.
- **Complete Resume Sections**: Personal Info & Profile Photo (with automatic compression), Summary, Skills, Work Experience, Education, Projects, Certifications, Languages, Achievements, Volunteer Experience, Interests, and Custom Sections.
- **PDF Resume Import**: Extract selectable text from existing PDFs (`pdfjs-dist`) and review/edit fields before importing.
- **ATS Readiness & Keyword Checker**: Evaluate completeness and compare against any job description.
- **AI Writing Assistance**: Enhance Professional Summary and Work Experience descriptions via Groq API (`server/app.js`).
- **Auth, Cloud Sync & Shareable Links**: Works out of the box with local Express + JSON storage, or connect Supabase using `supabase_schema.sql` and `client/.env`.
- **A4 Print-Ready PDF Export**: Clean print CSS with preserved colors and layouts.

## Setup

### 1. Backend (local Express)
```bash
cd server
npm install
cp .env.example .env
# Add your GROQ_API_KEY to server/.env
npm run dev
```

Express listens on `PORT` (default `5000`). To use the local JSON auth/storage fallback, set `ENABLE_LOCAL_STORE=true` in `server/.env`. These routes are disabled when it is `false` (the default in `server/.env.example` and in production).

### 2. Frontend
```bash
cd client
npm install
# Optional: copy .env.example to .env and add Supabase credentials
npm run dev
```

## Backend on Cloudflare Workers

The backend uses the official Cloudflare Express-on-Workers integration (`httpServerHandler` from `cloudflare:node`) with Node.js compatibility enabled in `server/wrangler.jsonc`. The Worker entrypoint is `server/worker.js` and does not import the filesystem-backed local store.

Files:
- `server/app.js`: Express app and all API routes (`/`, `/api/enhance`, auth/resume/share routes).
- `server/localStore.js`: filesystem JSON store used only by local Express development.
- `server/server.js`: local Node entrypoint (`npm run dev`, `npm start`).
- `server/worker.js`: Worker entrypoint (no filesystem storage).
- `server/wrangler.jsonc`: Wrangler configuration.

### Secrets and variables

Set the Groq key as a Worker secret (never put it in frontend code or commit it):
```bash
cd server
npx wrangler secret put GROQ_API_KEY --config wrangler.jsonc
```

CORS defaults to:
- `https://karyvo-web.pages.dev` (production Cloudflare Pages domain)
- `http://localhost:5173` (local development)

To allow additional development origins, set `CLIENT_ORIGIN` or `CLIENT_ORIGINS` (comma-separated) as Worker vars/secrets. No wildcard origins are allowed.

`ENABLE_LOCAL_STORE` is not read by the Worker entrypoint; local JSON storage is unavailable in Cloudflare Workers. Keep it disabled (`false`) in production.

### Local Wrangler smoke test
```bash
cd server
npm install
npm run dev:worker
# In another terminal:
curl http://127.0.0.1:8787/
curl -X POST http://127.0.0.1:8787/api/enhance \
  -H 'Content-Type: application/json' \
  -d '{"text":"Improved software engineer with API experience.","type":"summary"}'
```

### Deploy
```bash
cd server
npm run deploy
```

Do not deploy until you have verified the Worker URL and set the `GROQ_API_KEY` secret.

## Legal, privacy & deletion

The website includes legal pages at `/terms`, `/privacy`, `/cookies`, `/copyright`, `/ai-disclaimer`, `/acceptable-use`, `/data-deletion`, and `/contact`. Footer links point to these pages.

Account deletion endpoint `POST /api/account/delete` is implemented in `server/app.js`. It verifies the caller's Supabase access token via Supabase Auth and uses a server-only Supabase service-role key to delete the user's resume rows and Auth account. It requires `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` as Worker secrets/vars. If these are absent, the endpoint returns 501 and the UI shows an error. Do not enable it without setting the secrets server-side.

For manual deletion requests, operators can contact the email listed in `/contact`.
