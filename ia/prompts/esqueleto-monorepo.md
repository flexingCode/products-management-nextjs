# Instrucciones seguidas

Encargo para crear solo el esqueleto. El texto de abajo es el que se siguió. No incluye instrucciones internas del agente.

---

Create ONLY the project skeleton for a technical test. Do not implement user stories, auth, products CRUD, or the CSV load.

Workspace: /agent/prueba-goes (create it). You share this machine. Do not push to any remote. Do not add a git remote.

Source files already on disk (copy, do not rewrite the CSV or compose):

- /cursor/stores/self/uploads/docker-compose.yml
- /cursor/stores/self/uploads/productos.csv
- /cursor/stores/self/uploads/README.md (reference only; write your own root README)
- /cursor/stores/self/uploads/PruebaTecnica_Productos_UPC.pdf

## Layout

prueba-goes/

- fe/ — Next.js + React + TypeScript
- be/ — NestJS + TypeScript
- data/productos.csv
- docker-compose.yml (the delivered file, unchanged)
- .env and .env.example (COMMIT them; the evaluator must boot without extra config)
- ia/README.md, ia/prompts/, ia/planes/
- .gitignore at the root, and in fe/ and be/
- .cursor/skills/ with project standards

.env values from the compose defaults:

- POSTGRES_DB=productos_upc
- POSTGRES_USER=prueba
- POSTGRES_PASSWORD=prueba123
- POSTGRES_PORT=5432
- DATABASE_URL=postgresql://prueba:prueba123@localhost:5432/productos_upc

API on port 3000, Front on port 3001. Do not start the apps as long-running servers. Build them to prove they compile.

## Frontend (fe)

Create with create-next-app: TypeScript, Tailwind, App Router, src/, ESLint, npm. No pages router.

Structure:

- src/components/ — shared components only. One folder per component (component + index). Nuclear/small pieces, composed into larger ones. Include one real example (a Button) so the pattern exists, used by the home page.
- src/hooks/ — shared hooks only.
- src/services/ — HTTP/service layer that hooks call. No fetch scattered in components. A typed api client stub is enough.
- src/store/ — Zustand for client persistence. One typed store stub is enough.
- src/app/ — Next.js routes. If a page needs a custom component, hook, or service, colocate it in that route folder (components/, hooks/, services/), not in the shared folders.
- Prefer Server Components. Add "use client" only where there is state, events, or browser APIs. The Zustand stub and Button may be client; the home page should stay a server component that can render the button.
- Tailwind only for styles. No CSS modules, no styled-components.
- package.json script so `npm run dev` uses port 3001.

## Backend (be)

NestJS + TypeScript, npm. Clean architecture folders, empty of business logic but real and compiling:

- src/domain/ — entities and repository ports. No framework imports.
- src/application/ — use cases. Depends only on domain.
- src/infrastructure/ — database, ORM, config adapters. Not wired to a real DB yet.
- src/presentation/ — controllers, modules, DTO pipes. NestJS lives here.

A minimal AppModule must boot and expose GET / that returns a short JSON saying the API is up. No /health feature, no products, no auth.
Listen on port 3000 via env PORT.
ORM is not installed yet. Do not add TypeORM/Prisma in this step.

SOLID: one reason to change per class. Do not dump logic in main.ts.

## Skills

English SKILL.md files under .cursor/skills/. Short, concrete skills the next increments must follow:

1. Frontend structure and SOLID (folder rules above, nuclear components, no business logic in presentational components).
2. Server vs client rendering (when "use client" is allowed).
3. Backend clean architecture and SOLID (dependency direction, normalized DB later, no fat controllers).
4. Git workflow: branch per story, merge to main only after it works, commit format EXACTLY `<feature | bug | chore> - <detail in Spanish>`. Examples: `chore - esqueleto del backend NestJS`, `feature - carga inicial del catalogo`. Never Conventional Commits. Never one giant commit. Never push until the user says the story is verified.

## Git (local only)

git init, default branch main.
Create short-lived branch `chore/base-estructura` from main.
Make separate commits as you go, on that branch, messages in Spanish, format above. At least:

- chore - estructura del monorepo y base de datos
- chore - esqueleto del backend NestJS
- chore - esqueleto del frontend Next.js
- chore - gitignore skills y carpeta ia

Ignore generated dirs only: node_modules, dist, .next, coverage, out, *.log, .DS_Store. Do NOT ignore .env (the test requires it in the repo). Do ignore .env.local and .env.*.local.
After BOTH `npm run build` succeed in fe and be, merge the branch into main (no fast-forward if possible, or a merge commit) and leave the repo on main. Delete the local feature branch after the merge. Do not push.

## ia/

Document honestly that Cursor was used to scaffold this base.

- ia/README.md: tool, what was accepted, what you changed, what you discarded and why.
- ia/prompts/: the instructions you actually followed (this task).
- ia/planes/: a short plan of this scaffold only, and a note that HU-01..HU-04 are later increments (do not design their code).

## Root README

Spanish, short: how this repo is laid out, how to start Postgres with the delivered compose, that API and Front are skeletons only, ports 3000 and 3001, and that user stories are not implemented yet. Mention credentials of the database (prueba / prueba123, db productos_upc). Do not invent app user credentials yet.

## Done when

- /agent/prueba-goes exists and is a git repo on main
- fe and be both `npm run build` exit 0
- git log shows several commits, not one
- no user-story code

Report: branch state, commit list, build results, and anything you had to change from these instructions.
