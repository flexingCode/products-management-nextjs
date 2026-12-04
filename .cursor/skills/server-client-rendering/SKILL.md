---
name: server-client-rendering
description: When a Next.js file in fe/ may use the use client directive. Use when adding components, hooks, stores, or pages.
---

# Server vs client rendering

Prefer Server Components. A file in `src/app/` is a server component unless it starts with `"use client"`.

## When the directive is allowed

Add `"use client"` only when the file uses one of these:

- React state or a store (`useState`, `useEffect`, Zustand)
- an event that must run in the browser (`onClick`, `onChange`)
- a browser API (`localStorage`, `window`, `document`)

The Zustand stub and an interactive leaf such as `Button` are client modules. A server page may render those client components.

## When it is not allowed

- A page that only renders markup and server data stays a server component.
- A service that only calls `fetch` does not get the directive. Server and client code can both import it.
- Do not mark a whole page as client so that one child can hold state. Push the client boundary down to that leaf.

## Check

Name the state, the event, or the browser API that requires the directive. If you cannot name one, leave the file as a server component.
