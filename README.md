# Fitness Admin Web App (Nuxt)

Staff-facing admin web of the **FitnessCenter Suite** (with the FastAPI backend and the Flutter mobile app). Serves **admin/manager** and **trainer** from one app — role resolved at login drives navigation and route guards — while members are turned away to the mobile client. Shares one identity model with the rest of the ecosystem.

## Implemented architecture

- **Config-driven CRUD** — management screens are declared as entries in a shared resource registry (`app/config/crudResources/` — one file per resource, aggregated in `index.ts` as `adminCrudResources`); a single generic page renderer turns each declaration into a full screen (data table, filters, row actions, create/edit/confirm dialogs). Adding/reshaping a section is mostly configuration, not new bespoke pages.
- **Role-adaptive UI** — Firebase-first auth with backend role lookup (`/auth/firebase-login`); navigation and route middleware enforce what each role sees.
- **Two-way notifications** — a live in-app inbox (`useNotificationsFeed`, short-interval polling) surfaces member-triggered events from the mobile app (new bookings/cancellations) with toast + sidebar unread badge; admins also dispatch outbound push announcements that reach members via the backend's FCM.
- **Responsive by design** — SaaS sidebar layout, tables, and dialogs adapt from desktop down to small screens; light/dark theming and EN/ES localization aligned with the mobile client.
- Talks to the FastAPI backend's member and additive admin endpoints.

## Tech stack

**Nuxt.js · Vue 3 · TypeScript · Tailwind CSS · Firebase**

## Environment

Copy `.env.example` to `.env` and set Firebase web credentials:

```bash
cp .env.example .env
```

Required values:

- `NUXT_PUBLIC_FIREBASE_API_KEY`
- `NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NUXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NUXT_PUBLIC_FIREBASE_APP_ID`

Optional:

- `NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`

After updating env vars, restart `bun run dev`.

## Run

```bash
bun install
bun run dev
```

App URL: `http://localhost:3000`

## Build

```bash
bun run build
bun run preview
```

## Docker (Dokploy)

```bash
docker build -t fitness-admin-web .
docker run -p 3000:3000 \
	-e NUXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000/api/v1 \
	-e NUXT_PUBLIC_FIREBASE_API_KEY=... \
	-e NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN=... \
	-e NUXT_PUBLIC_FIREBASE_PROJECT_ID=... \
	-e NUXT_PUBLIC_FIREBASE_APP_ID=... \
	-e NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=... \
	fitness-admin-web
```

## Dokploy deployment notes

- Service port: `3000`
- Start command (already in Dockerfile): `node .output/server/index.mjs`
- Required env vars:
	- `NUXT_PUBLIC_API_BASE_URL`
	- `NUXT_PUBLIC_FIREBASE_API_KEY`
	- `NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
	- `NUXT_PUBLIC_FIREBASE_PROJECT_ID`
	- `NUXT_PUBLIC_FIREBASE_APP_ID`
- Optional env vars:
	- `NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- Health endpoint: `GET /api/health`
- After updating env vars, redeploy the service to pick up changes

## Key routes

- `/login`
- `/admin/home`
- `/admin/bookings`
- `/admin/trainers`
- `/admin/disciplines`
- `/admin/memberships`
- `/admin/notifications`

## Reuse pattern

- Shared resource registry: `app/config/crudResources/` (per-resource files + `index.ts` → `adminCrudResources`)
- Generic page renderer: `components/crud/ResourceCrudPage.vue`
- Shared template/table: `components/crud/CrudPageTemplate.vue`, `components/crud/DataTable.vue`
- Shared form dialogs: `components/crud/ActionFormDialog.vue`, `components/crud/ConfirmDialog.vue`
