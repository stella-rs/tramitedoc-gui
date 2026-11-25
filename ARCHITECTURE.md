# Architecture and Development Rules

Before modifying or creating code, **first review the current structure**. Do not create files, actions or hooks without checking whether an equivalent already exists. The goal is a clean, modular, reusable architecture with no duplication (same rules as `lister-app`, adapted to a static export).

> **Project root:** there is **no `src/` folder**. `app/`, `features/`, `components/`, `lib/`, `hooks/` live at the root. `legacy/` holds the pre-Next (Vite) sources only while the migration lands: read it to port code, never import from it.

---

# 0. Static export (read first)

The console is **one static export** (`output: 'export'`, `trailingSlash: true`) served by nginx and bundled by Tauri. There is **no server at runtime**:

- No server actions (`'use server'`), no route handlers, no `proxy.ts`/middleware, no cookies, no `headers()`, no ISR, no `next/image` optimization (`images.unoptimized`).
- Pages are prerendered at build time. Anything that touches `window`, `localStorage`, `navigator`, WebSocket, pdf.js or Tauri runs **only in the browser**: inside effects/handlers, behind `useSyncExternalStore`, or in a module loaded with `next/dynamic(..., { ssr: false })` (e.g. `components/layout/pdf-viewer.tsx`).
- Tauri plugins (`@tauri-apps/*`) are imported dynamically inside the function that needs them (see `lib/pick-pdf.ts`, `lib/save-file.ts`).
- Desktop vs web is a **build-time constant**: `IS_TAURI` / `ADMIN_ENABLED` / `AGENT_ENABLED` / `AUTH_CONFIGURED` in `lib/env.ts`. `AGENT_ENABLED` (today always true: web and desktop) gates the agent (provider, header badge, `/sign`, `/validate`); read it with `useOptionalAgent()` outside the agent pages. Firmar / Validar are outside the admin gate: their server options (test certificate, profiles, server validation) call `/api/admin/*` only when `useAdminSession().available`. Never detect Tauri from `window`.
- Build variables: only the `APP__*` whitelist in `next.config.ts` reaches the bundle, read through `config` in `lib/env.ts`.
- Dynamic routes need `generateStaticParams`. `/system/[slug]` (and `/tenant/[slug]`, the same way) exports a single `'_'` page (`SLUG_PLACEHOLDER`); nginx (`nginx.conf`) and Tauri (`src-tauri/src/system_routes.rs`) serve it for every real slug, and the page reads the real slug from the URL with `useSystemSlug()` (`features/systems/hooks/use-system-slug.ts`), never from `params`.
- Links use `next/link` / `useRouter` from `next/navigation`. Paths end with `/` at runtime (`/system/`); compare paths with `normalizePath` (`components/layout/nav-items.ts`).

---

# 1. Feature-Based Architecture

```text
features/
└── <module>/
    ├── components/
    ├── hooks/
    ├── actions/
    ├── lib/          (optional: pure helpers of the module, with their *.test.ts)
    └── types/
        └── index.ts
```

Modules: `auth`, `agent` (local agent WebSocket), `home`, `tenants` (entities and their detail page: SGD credential, logos, samples, test certificates, tests), `systems` (API keys, logos and test runs: hooks/actions/components reused by `tenants`; its `/system` pages stay only for old links), `profiles`, `certificates`, `audit`, `signer`, `validate`, `settings`.

The console is centred on each entity's SGD: an API key with `tenant_id` is "the SGD of that entity" and the UI names it «SGD de <entidad>» (`sgdLabels`, `useSgdLabels` in `features/tenants`). Nothing links to `/system`.

Each module keeps its own `components`, `hooks`, `actions` and `types`. Do not move them to global folders if they belong to one feature. Shared, feature-agnostic pieces go to `components/ui`, `components/layout`, `lib/` or `hooks/`.

`app/` only holds routes: each `page.tsx` exports `metadata` and renders one component from its feature. No logic in `app/`.

---

# 2. Types and Interfaces

All types and interfaces of a module live in `features/<module>/types/index.ts` — including component props. Do not create `*.types.ts` / `*.interface.ts` files. Components, hooks and actions import from `../types`. Never duplicate a type across modules: import it from the module that owns it (e.g. `import type { SigningProfile } from '@/features/profiles/types'`).

Cross-feature API plumbing types (`ActionResult`, `ApiFailure`, `RequestOptions`) live in `lib/api/types.ts`.

---

# 3. Components

Components live in `features/<module>/components/`, **flat** (siblings, no nested folders). One component per file, kebab-case file name, PascalCase export. `'use client'` on every component that uses state, effects, context or browser APIs.

---

# 4. Responsibility of Components

Components render: they receive props, use hooks, show states and run UI events. They must not call actions, call the API, build payloads, clean/transform request data, or implement filtering/pagination logic.

```text
Component → Hook → Action → tramitedoc-api
```

A component never imports an action.

---

# 5. Actions: One File per Endpoint

Actions are **browser fetch calls** to tramitedoc-api (no `'use server'`). One endpoint → one action → one file:

```text
actions/
├── get-keys.ts        → getKeysAction
├── create-key.ts      → createKeyAction
├── update-key.ts      → updateKeyAction
└── revoke-key.ts      → revokeKeyAction
```

Every action uses `apiRequest` from `lib/api/client.ts` and returns `Promise<ActionResult<T>>` — it **never throws**:

```ts
import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { ApiKeyDetail } from '../types';

// GET /api/admin/keys/{ref}: by UUID or slug
export const getKeyAction = (ref: string): Promise<ActionResult<ApiKeyDetail>> => apiRequest<ApiKeyDetail>(`/api/admin/keys/${enc(ref)}`);
```

`ActionResult<T> = { ok: true; data: T } | { ok: false; status; message; detail? }` (status 0 = network/CORS, 401 = session expired, 403 = no admin role). The access token and the 401 handling are wired by `AuthProvider`; actions never read tokens.

The local agent is not an HTTP endpoint: its requests go through `useAgentWebSocket()` (`features/agent`), called from hooks.

---

# 6. Hooks: One Hook per Action

```text
getKeysAction    → useGetKeys
createKeyAction  → useCreateKey
```

GET-like hooks wrap the generic `useActionQuery` (`hooks/use-action-query.ts`):

```ts
export const useGetKeys = (): ActionQueryState<ApiKeyList> => useActionQuery(getKeysAction, []);
```

It returns `{ data, error: ApiFailure | null, loading, reload }`. Mutation hooks keep their own `busy`/`error` state and return what the component needs. A page may also have a composing hook (`use-systems-page.ts`) that combines several hooks and UI state.

---

# 7. Responsibility of Hooks

Hooks call actions and own the logic that feeds components: cleaning, transformation, payload building, error handling, UI state, filters, pagination, URL/search-param state, and turning backend responses into what the component renders.

```text
Backend → Action → Hook → prepared data → Component
```

There is no toast library: show errors inline with `ApiErrorAlert` (`components/layout/api-error-alert.tsx`, accepts an `ApiFailure`, a message or null) or in the dialog that triggered the action. `ConfirmDialog.onConfirm` resolves with an error message (or nothing to close).

---

# 8. POST / PATCH / PUT

The component sends **raw** form data to the hook. The hook cleans, transforms, builds the payload, calls the action, handles the error and returns the result. The action only talks to the endpoint.

# 9. DELETE

No transformation, but the same separation: Component → Hook → Action.

# 10. Specialized GET

One action per endpoint, even when the same endpoint is called with or without filters/pagination: parameters are optional arguments of that single action (e.g. `getAuditAction({ limit, offset })`, `getProfilesAction({ keyId })`).

---

# 11. Shared building blocks

| Need | Use |
|---|---|
| Call the API | `apiRequest` / `enc` (`lib/api/client.ts`) |
| Load data in a hook | `useActionQuery` (`hooks/use-action-query.ts`) |
| Session, login, admin role | `useAuth()` (`features/auth/hooks/use-auth.ts`) |
| Local agent (status, certificates, sign, validate, stage a PDF) | `useAgentWebSocket()` (`features/agent/hooks/use-agent-websocket.ts`), `AgentDisconnected`, `AgentStatusBadge` |
| Page title + actions | `PageHeader` (`components/layout/page-header.tsx`) |
| API error | `ApiErrorAlert` (`components/layout/api-error-alert.tsx`) |
| Detail page name in the header breadcrumb | `useBreadcrumbTitle(name)` (`components/layout/breadcrumb-context.tsx`) |
| Show a PDF (client-only) | `PDFViewer` (`components/layout/pdf-viewer.tsx`) |
| Build flags and config | `config`, `IS_TAURI`, `ADMIN_ENABLED`, `AUTH_CONFIGURED` (`lib/env.ts`) |
| Files | `pickPdf` / `pickFile` (`lib/pick-pdf.ts`), `saveFile` (`lib/save-file.ts`), `base64ToBytes` / `bytesToBase64` (`lib/bytes.ts`) |
| Dates | `formatDateTime`, `isoToLocalInput`, `localInputToIso` (`lib/format.ts`) |
| UI | `components/ui`: `Button` (asChild), `Badge`, `Dialog*`, `ConfirmDialog`, `Table`/`THead`/`Th`/`Tr`/`Td`/`EmptyRow`, `Input`/`Select`/`Field`/`Checkbox`, `CopyButton` |
| Theme | `useTheme()` (`components/providers/theme.tsx`), `ThemeToggle` |

---

# 12. Code style

- Prettier (`.prettierrc`: single quotes, semicolons, long lines) and ESLint (`eslint-config-next` core-web-vitals + typescript) must pass: `pnpm lint`.
- Arrow functions with explicit return types (`(): JSX.Element =>`, `(): void =>`).
- One-line English comments above non-obvious code; Spanish for UI copy.
- Pure logic goes to `features/<module>/lib/*.ts` with a `*.test.ts` next to it (vitest, node environment).
