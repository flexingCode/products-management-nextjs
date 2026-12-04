---
name: frontend-structure
description: Folder rules and SOLID for the Next.js app in fe/. Use when adding pages, components, hooks, services, or Zustand state.
---

# Frontend structure and SOLID

`fe/` is Next.js with the App Router, TypeScript, and Tailwind. Shared code and route code stay apart.

## Folders

- `src/components/` — shared components only. One folder per component: the component file plus `index.ts`. Build small pieces and compose them. Presentational components do not hold business rules.
- `src/hooks/` — shared hooks only. A hook calls a service or a store. It does not render markup and it does not own URLs.
- `src/services/` — the only HTTP layer. Hooks call services. Components do not call `fetch`.
- `src/store/` — Zustand stores for client persistence.
- `src/app/` — routes. If a route needs its own component, hook, or service, colocate it in that route folder (`components/`, `hooks/`, `services/`). Do not put route-only code in the shared folders.

## SOLID

- One reason to change per component. A button does not load products. A page composes pieces.
- Styles are Tailwind classes on the elements. No CSS modules. No styled-components. Do not add a new global stylesheet besides the Tailwind entry.
