# AGENTS.md — FitnessCenter Admin Web

Staff-facing admin web of the FitnessCenter Suite (with the FastAPI backend and
Flutter mobile app). Serves **admin/manager** and **trainer** from one app; role
is resolved at login and drives navigation + route guards. Members are turned
away to the mobile client. See `README.md` for the full narrative.

## Stack

Nuxt 4 · Vue 3 (`<script setup>`) · TypeScript · Tailwind CSS · Firebase ·
`@tanstack/vue-table` · `zod` · `lucide-vue-next`. Package manager: **bun**.

## Layout (`app/`)

Nuxt 4 `app/` dir. Key areas: `pages/admin/*`, `components/crud/`,
`components/layout/`, `composables/`, `config/crudResources/`, `middleware/`,
`plugins/`, `assets/styles/`. Server routes in `server/api/`.

## Commands

```bash
bun install
bun run dev          # http://localhost:3000
bun run build && bun run preview
bun run typecheck    # nuxt typecheck (vue-tsc)
bun run lint         # eslint
bun run test         # vitest run
```
Health endpoint: `GET /api/health`.

## Core conventions (follow these — they are the whole design)

- **Config-driven CRUD.** Management screens are declared, not hand-built. Add a
  per-resource file in `app/config/crudResources/`, aggregated in `index.ts` as
  `adminCrudResources`. A single generic renderer (`components/crud/
  ResourceCrudPage.vue`) turns each declaration into a full screen: data table,
  filters, row actions, create/edit/confirm dialogs.
- **To add or reshape an admin section, edit config first** — only drop to
  bespoke components when a declaration genuinely can't express it. Reuse the
  shared pieces: `CrudPageTemplate.vue`, `DataTable.vue`, `ActionFormDialog.vue`,
  `ConfirmDialog.vue`.
- **Auth & roles.** Firebase-first auth, then backend role lookup via
  `/auth/firebase-login` (this app sends `X-Client-Platform: web`). Navigation
  and route middleware (`middleware/auth.global.ts`) enforce per-role access.
  Never gate purely on the client — the backend is authoritative.
- **Notifications.** Live in-app inbox via `useNotificationsFeed` (short-interval
  polling) surfaces member-triggered events (bookings/cancellations) with toast +
  sidebar unread badge; admins dispatch outbound push that reaches members via
  the backend's FCM. Reuse `useToasts` / existing composables.

## Cross-frontend cohesion (keep aligned with the mobile app)

- Use the shared **12-hour time format** and the shared **status-badge palette**.
- Support **light/dark theming** (theme-aware colors, via `useTheme`) and
  **EN/ES localization** (`useLocale`); don't hardcode colors or copy strings.

## Conventions

- API calls go through `useApiClient` / the existing composables — don't fetch
  ad hoc. Validate inputs/forms with `zod`.
- Config (API base, Firebase) comes from `NUXT_PUBLIC_*` runtime env. Never
  hardcode endpoints or commit real `.env` values.
- Vue 3 `<script setup>` + TS; run `bun run typecheck` and `bun run lint` before
  considering a change done.
