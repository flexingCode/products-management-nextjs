---
name: git-workflow
description: Branch, merge, and commit message rules for this repo. Use before every commit. Never Conventional Commits. Never push until the user says the story is verified.
---

# Git workflow

One short-lived branch per story. `main` stays on the last story that already works.

## Branches

- Create the branch from `main`.
- Merge it into `main` only after that story works.
- Prefer a merge commit (`--no-ff`) so the story stays visible.
- Delete the local feature branch after the merge.

## Commits

Several small commits. Never one giant commit.

Message format, exact:

```text
<feature | bug | chore> - <detail in Spanish>
```

Examples:

```text
chore - esqueleto del backend NestJS
feature - carga inicial del catalogo
```

- The prefix is `feature`, `bug`, or `chore`. Then space, hyphen, space. Then the detail in Spanish.
- Never Conventional Commits. Do not use `feat:`, `fix(scope):`, or English conventional types.
- Do not push until the user says the story is verified.
- Do not add a git remote unless the user asks.
- Commit `.env`. Do not ignore it. Ignore `.env.local` and `.env.*.local`.

## Before the merge

The checks for that increment pass. For the skeleton, `npm run build` in `fe/` and in `be/` must exit 0. If they fail, fix them on the branch. Do not merge a broken branch.
