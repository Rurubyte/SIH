# RoomVaasi — Monorepo (Client + API)

RoomVaasi is an AI-assisted student co‑living platform. This repository is configured as an **npm workspaces + Turborepo** monorepo:

- `apps/client` — Next.js App Router frontend (Tailwind + shadcn/ui + Zustand + TanStack Query)
- `apps/server` — Express + Prisma + PostgreSQL + Redis + Socket.io + Razorpay/OpenAI integrations
- `packages/shared-types` — lightweight shared TypeScript types

## Prerequisites

- Node.js 20+ recommended
- PostgreSQL 16+ (Docker Compose provided)
- Redis (optional but recommended for JWT blacklist + AI/match caching)

## Quick start

1. Install dependencies from the repo root:

```powershell
cd "C:\Users\33raw\Downloads\roomvaasi"
npm install
```

2. Start databases (optional but typical for local dev):

```powershell
docker compose up -d
```

3. Configure environment variables:

- Copy `.env.example` → `apps/server/.env` and fill in secrets for anything you plan to exercise (email, Cloudinary, Razorpay, OpenAI).
- Copy the frontend section of `.env.example` → `apps/client/.env.local`.

`apps/server` automatically falls back to **non-production defaults** for `DATABASE_URL` / JWT secrets when `NODE_ENV` is not `production`, so you can boot the API quickly after `docker compose up`.

4. Migrate + seed:

```powershell
npm run db:migrate --workspace=@roomvaasi/server
npm run db:seed --workspace=@roomvaasi/server
```

Seed credentials (all emails are `@roomvaasi.com`):

- Admin: `admin@roomvaasi.com` / `Admin123!@`
- Owners: `owner1@roomvaasi.com` … `owner5@roomvaasi.com` / `Owner123!@`
- Students: `student1@roomvaasi.com` … `student20@roomvaasi.com` / `Student123!@`

5. Run everything:

```powershell
npm run dev
```

- Web UI: `http://localhost:3000`
- API: `http://localhost:5000/api/v1`
- The Next.js dev server **proxies** `/api/v1/*` → the backend (`apps/client/next.config.ts`), so browser calls can safely use `NEXT_PUBLIC_API_URL=/api/v1` with cookies (`withCredentials`).

## Architecture (backend)

Standard response envelope:

- Success: `{ success: true, data, message, meta? }`
- Error: `{ success: false, error: { code, message, details? } }`

Major route groups (all under `/api/v1`):

- `/auth`, `/users`, `/profiles`, `/listings`, `/roommates`, `/bookings`, `/payments`, `/messages`, `/notifications`, `/reviews`, `/ai`, `/admin`, `/maintenance`

Realtime (Socket.io; authenticate with `handshake.auth.token`):

- Client → Server: `join_conversation`, `leave_conversation`, `send_message`, `typing_start`, `typing_stop`, `mark_read`, `user_online`
- Server → Client: `new_message`, `typing_indicator`, `new_notification`, `booking_update`, `online_status`, …

## Frontend notes

The repository still contains the earlier RoomVaasi MVP UI under `apps/client/app/(app)/*` (dashboard, accommodations, matching, etc.). TanStack Query wiring lives in `apps/client/app/providers.tsx`.

**Authentication:** Full login / NextAuth / route guards are **not required for now**. There is no Next.js middleware enforcing redirects—you can browse the UI without signing in. Optional helpers (`apps/client/store/authStore.ts`, `apps/client/lib/api.ts`) stay for when you wire JWT + cookies later. Protected API routes still expect a Bearer token when you call them from code.

## Useful scripts

- `npm run dev` — Turbo dev (client + server)
- `npm run build` — Turbo build
- `npm run db:studio --workspace=@roomvaasi/server` — Prisma Studio

## API documentation

OpenAPI is not generated in-repo yet; treat `apps/server/src/modules/**` as the source of truth for endpoints and payloads.
