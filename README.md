# Superleap Lead CRM

A single-page Lead Management CRM built for the Superleap Frontend Intern Assessment. Browse, search, create, edit, delete, and transition leads through a sales pipeline with list and Kanban views, bulk actions, and virtualization for large datasets.

## Tech Stack

| Layer | Choice | Why |
|-------|--------|-----|
| **Framework** | React 19 + Vite + TypeScript | Fast dev experience, strong typing for the lead model and status enum |
| **Routing** | React Router v7 | Deep-linkable URLs (`/leads/:id/edit`, `/board?q=...`) |
| **Server state** | TanStack Query | Caching, optimistic updates, and consistent loading/error handling for all API calls |
| **Forms** | React Hook Form + Zod | Client-side validation with disabled submit until valid |
| **Styling** | Tailwind CSS v4 + CSS variables | Custom dark theme without heavy UI kit defaults |
| **Mock API** | json-server on `seed.json` | Matches assessment REST contract (`GET/POST/PUT/PATCH/DELETE /leads`) |
| **DnD (Level 2)** | @dnd-kit/core | Lightweight, accessible, works well with React 19; easier to customize than react-beautiful-dnd |
| **Virtualization (Level 3)** | @tanstack/react-virtual | Renders only visible rows — keeps 5,000+ leads smooth in the list view |

## Quick Start

```bash
npm install
npm start
```

This runs json-server on **port 3001** and Vite on **port 5173**. Open [http://localhost:5173](http://localhost:5173).

Or run separately:

```bash
npm run server   # mock API
npm run dev      # frontend
```

### Large dataset (5,000 leads)

```bash
npm run seed:large
npm run server:large
npm run dev
```

## Features

### Level 1 — Required
- **`/leads`** — Virtualized table with name, email, status badge, source, updated time
- Status filter pills, debounced search (name/email)
- Create / edit modal with Zod validation
- Delete with confirmation + optimistic removal + rollback
- Status transitions — only valid next statuses shown; terminal leads locked
- Deep links: `/leads/:id`, `/leads/:id/edit` survive refresh

### Level 2 — Kanban
- **`/board`** — Drag-and-drop columns (NEW → CONVERTED, LOST)
- Invalid drops rejected with toast; no API call
- Optimistic status updates with rollback on failure
- Filters/search shared via URL query params between `/leads` and `/board`

### Level 3 — Bulk + Performance
- Row checkboxes + floating bulk action bar
- Bulk delete and bulk status change (common valid transitions only)
- Result modal when partial failures occur (per-lead error reasons)
- `@tanstack/react-virtual` for 5,000+ row performance
- URL state: `q`, `status`, `sortBy`, `order` (+ route for list vs board)

## Design Decisions

### Component & state organization
- **`src/pages/`** — route-level composition (`LeadsPage`)
- **`src/components/leads|kanban|bulk|ui/`** — focused UI pieces
- **`src/hooks/useLeads.ts`** — all TanStack Query mutations/queries
- **`src/lib/`** — API client, status rules, URL filter sync
- Form state stays inside `LeadForm`; server state in React Query; UI state (modals, selection) in the page

### Status rules in the UI
`src/lib/status.ts` defines `VALID_TRANSITIONS`. `StatusTransition` and Kanban only render allowed targets. Terminal statuses (`CONVERTED`, `LOST`) show a lock — invalid options are never offered.

### Offline / concurrent edits (future)
- Use React Query `staleTime` + background refetch on focus
- Optimistic updates with version/conflict detection (ETag or `updated_at` check)
- Show merge UI when server `updated_at` differs from client snapshot

### Another week
- Activity timeline per lead
- Undo for delete/status change
- Keyboard shortcuts for navigation
- E2E tests with Playwright

## AI Usage Note

AI tools were used for scaffolding (Vite setup, boilerplate patterns) and speeding up repetitive UI. All status-transition logic, URL filter sync, bulk result handling, and virtualization wiring were reviewed and adjusted manually. Suggestions that added unnecessary abstractions or extra dependencies were rejected in favor of a smaller, readable codebase.

## Project Structure

```
src/
├── components/
│   ├── bulk/       # BulkActionBar, BulkResultModal
│   ├── kanban/     # KanbanBoard (dnd-kit)
│   ├── leads/      # Table, form, modals, status transition
│   └── ui/         # Modal, StatusBadge
├── hooks/          # useLeads, useDebouncedValue
├── lib/            # api, status, urlFilters, utils
├── pages/          # LeadsPage
└── types/          # Lead, LeadStatus, BulkActionResult
```

## Screen Recording

Add a 1–3 minute Loom walkthrough link here before submission.
