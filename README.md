# VendorCRM

A modern, portfolio-quality **CRM frontend** for a single-vendor business — built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4**, and hand-built **shadcn-style** UI primitives.

This is a **frontend-only** project: there is no backend. All data lives in **localStorage**, which acts as a lightweight local database. Every create / read / update / delete / search / filter / sort operation routes through a reusable storage utility layer, so the app behaves like a real data-driven product and survives page reloads.

## Features

- **Dashboard** — KPI cards, revenue/sales/growth charts, lead-source donut, recent activity, upcoming meetings, quick actions, and top performers.
- **Customers** — sortable/filterable table + grid view, bulk selection, column visibility, CSV import/export, full CRUD modals, and a rich detail page (timeline, notes, deals, tasks, documents).
- **Leads & Deals** — drag-and-drop Kanban pipelines (with table views), stage management, and lead-to-customer conversion.
- **Tasks** — board / list / table views with priorities, labels, due dates, and completion.
- **Calendar** — month / week / day views with event CRUD.
- **Team** — member directory, roles, performance, and per-member profiles.
- **Reports** — analytics with date-range filters plus print / export.
- **Documents** — folders, grid/list views, upload, rename, move, and share.
- **Messages** — two-pane chat with typing indicator, emoji, and persistence.
- **Notifications, Settings, Profile**, and a **⌘K command palette** for global search.
- **Light / dark / system themes**, fully responsive, keyboard-friendly, with loading / empty / error states throughout.

## Architecture

```text
src/
  app/                 # App Router routes ( (app) group wraps the shell )
  components/
    ui/                # Reusable primitives (Button, Dialog, Table, …)
    features/          # Domain components (forms, kanban, badges, activity feed)
    charts/            # Recharts wrappers (themed, accessible)
    shell/             # Sidebar, topbar, command palette, page header
  hooks/               # useCollection / useLocalValue (reactive storage), useDataTable
  lib/
    storage.ts         # localStorage utility layer (getItem, setParsedItem,
                       #   replaceItemById, deleteItemById, toggleItemStatus, …)
    types.ts           # Domain models
    seed.ts / db.ts    # Mock data + idempotent seeding
    analytics.ts       # Dashboard/report computations
```

## Commands

Package manager is **pnpm**.

```bash
pnpm dev      # Dev server (Turbopack) at http://localhost:3000
pnpm build    # Production build — type-checks + prerenders all routes
pnpm start    # Serve the production build
pnpm lint     # Biome check (lint + format + import-organize)
pnpm format   # Biome format --write
```

> On first load the app seeds localStorage with realistic demo data. To reset, clear site data in your browser (or call `resetData()` from `src/lib/db.ts`).
