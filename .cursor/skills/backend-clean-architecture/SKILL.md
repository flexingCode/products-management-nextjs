---
name: backend-clean-architecture
description: Dependency direction and SOLID for the NestJS API in be/. Use when adding use cases, entities, controllers, or database code.
---

# Backend clean architecture and SOLID

NestJS stays at the edge. Business rules do not import Nest, an ORM, or HTTP types.

## Dependency direction

- `src/domain/` — entities and repository ports. No framework imports. No Nest, no ORM, no `process.env`.
- `src/application/` — use cases. Import domain only.
- `src/infrastructure/` — database, ORM, and config adapters. Implement domain ports here. Do not import presentation.
- `src/presentation/` — controllers, modules, and DTO pipes. Map HTTP to a use case and back. No business rules and no SQL.

`main.ts` only boots the process and chooses the port. Feature logic does not go there.

## SOLID

- One class, one reason to change. A controller does not both enforce catalog rules and write rows.
- Controllers stay thin: read the request, call one use case, return the response.
- A use case depends on a repository port, not on a concrete database class.
- Normalize the database in the later catalog increment. Do not add that schema during a skeleton change, and do not model the catalog as one wide product row.

## Leave for the increment that owns it

- Do not install an ORM until the increment that persists data.
- Do not add products, auth, or the CSV load inside `AppModule` or `main.ts`.
