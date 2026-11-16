# Agent rules

Read [`ARCHITECTURE.md`](ARCHITECTURE.md) before changing code: feature modules (`features/<module>/{components,hooks,actions,types}`), one action per endpoint returning `ActionResult`, one hook per action, and the static-export constraints (no server code; browser/Tauri/pdf.js only on the client).

This is Next.js 16 — APIs and conventions may differ from older versions. Read the relevant guide in `node_modules/next/dist/docs/` (static exports: `01-app/02-guides/static-exports.md`) before using a Next API.

Checks before handing work back: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`.
