# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Next.js version warning

This project uses **Next.js 16 / React 19**, which has breaking changes from older
versions. APIs, conventions, and file structure may differ from your training
data. Read the relevant guide in `node_modules/next/dist/docs/` before writing
Next.js code, and heed deprecation notices. (See `AGENTS.md`.)

## What this is

A **frontend-only CRM** for a single vendor. **No backend** — `localStorage` is the
database. Every CRUD/search/filter/sort operation goes through the storage utility
layer in `src/lib/storage.ts`; components read reactively via the `useCollection` /
`useLocalValue` hooks in `src/hooks/use-storage.ts` (they subscribe to a change
event so writes anywhere re-render everywhere). Mock data is seeded idempotently on
first client load (`src/lib/db.ts` → `ensureSeeded`).

## Conventions

- UI primitives are hand-built in the shadcn style under `src/components/ui/` (no
  Radix). Domain components live in `src/components/features/`, the app chrome in
  `src/components/shell/`.
- Routes live in the `src/app/(app)/` route group, which wraps every page in the
  sidebar + topbar shell. `/` redirects to `/dashboard`.
- Pages that read `useSearchParams()` must be wrapped in `<Suspense>` (see the
  `?new=1` deep-link pattern in list pages).
- Design language: clean, neutral, professional. **Avoid** glassmorphism, heavy
  gradients, big shadows, large radii, bright colors. Small radius (8–12px), soft
  borders, subtle shadows. Chart colors use the validated tokens in `globals.css`.
- Keep `pnpm build` and `pnpm lint` green before finishing.

## Commands

Package manager is **pnpm** (see `pnpm-lock.yaml` / `pnpm-workspace.yaml`).

```bash
pnpm dev      # Dev server (Turbopack) at http://localhost:3000
pnpm build    # Production build — type-checks + prerenders all routes
pnpm start    # Serve the production build
pnpm lint     # Biome check (lint + format + import-organize diagnostics)
pnpm format   # Biome format --write
```
