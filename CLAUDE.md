# GarageLedger — Claude Code rules

Multi-tenant workshop ERP for UAE automotive service centres. Condensed from `docs/PRD.md`, `docs/tech-stack.md`, and `docs/PROJECT-CONTEXT.md` §A. These rules are binding for every agent and every module.

## Repo layout

- Backend code and backend env files live only in `backend/`.
- Frontend code and frontend env files live only in `frontend/`.
- Tests live with the code they test: backend tests in `backend/tests/` (golden, gates); frontend e2e in `frontend/tests/e2e`.
- No root `tests/` folder. No `.env` in the repo root — use `backend/.env` and `frontend/.env.local` (examples: `*.env.example`).
- `print-agent/` is standalone at the repo root (ZPL/TSPL print bridge).
- Shared libraries stay in `packages/`. Do not create `apps/`.
- Where the specs under `docs/` still say `apps/…` or root `tests/…`, follow `docs/REPO-LAYOUT.md`.

## Non-negotiable

1. **Suggest, never decide.** Financial, tax, payroll and statutory outputs are `VerificationPackage`s in `DRAFT_SYSTEM_GENERATED` until a Reviewer verifies and an Approver approves.
2. **Server-side gates.** No final export, ASP submit, WPS file, payroll posting, provision posting or period lock without `HIL.assertApproved()`, which returns HTTP 409 otherwise.
3. **Every computed figure** returns `{ value, trace }` with a `CalcTrace`. Never return bare numbers from a generator.
4. **Every mutation** writes an `AuditEvent`. The audit log is append-only and hash-chained.
5. **Every tenant table** has `tenant_id` and is protected by Postgres RLS.
6. **Money** is `numeric(18,4)` in the database and `decimal.js` in TypeScript. Never use floats.
7. **Wording:** use "supports/assists" for compliance; never "ensures", "guarantees" or "certifies".
8. **Cross-workstream changes** go through `packages/contracts` and need lead approval. Do not edit another workstream's internals.
9. **Do not commit or push** unless the human asks. Do not read or print `.env` files.
10. **Arabic (RTL) and English** are both required for every user-facing screen and document.

## Build order

Lead session follows PRD §17.3 steps 0→5. Builders work in parallel only within a step. See `.claude/agents/README.md`.
The current build step is shown in `docs/BUILD-STATUS.md`.

## Definition of Done (PRD §17.4)

Requirements linked in PRs; coverage gates; `can()` + RLS; AuditEvent on mutations; HIL packages + gates; CalcTrace on figures; EN/AR RTL; banned-phrases lint; OpenAPI + reversible migrations; module README.

## Stack reminders

- Monorepo: pnpm + Turborepo. Use `pnpm`, not npm, for installs and scripts.
- Frontend: Next.js 15 App Router in `frontend/`, Tailwind logical props, next-intl, `dir` per locale.
- Backend: NestJS modular monolith in `backend/` on Node.js 22+ (machine may run Node 24; engines `>=22`).
- DB: PostgreSQL 16 + RLS on host port **5433**; Redis on **6380** (local Docker; defaults often taken).
