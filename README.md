# GarageLedger

Multi-tenant workshop ERP for UAE automotive service centres.

TypeScript monorepo (`pnpm` + Turborepo). Product features are built by Claude Code agent teams per `docs/PRD.md` §17.

## Layout

| Path | Role |
|------|------|
| `backend/` | NestJS API + `backend/.env` + `backend/tests/{golden,gates}` |
| `frontend/` | Next.js 15 EN/AR UI + `frontend/.env.local` + `frontend/tests/e2e` |
| `print-agent/` | Local ZPL/TSPL print bridge |
| `packages/` | Shared libraries |
| `docker/` | Local Postgres 16 + Redis |
| `infra/terraform/` | Infra as code (WS9) |

There is no `apps/` or root `tests/` folder. Spec mapping: `docs/REPO-LAYOUT.md`.

## Ports (local)

| Service | Host port |
|---------|-----------|
| Postgres | **5433** |
| Redis | **6380** |
| Backend API | 3001 |
| Frontend | 3000 |

## Quick start

```powershell
pnpm install
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env.local
docker compose -f docker/compose.yaml up -d
pnpm turbo run lint typecheck test build
pnpm --filter @garageledger/backend dev
pnpm --filter @garageledger/frontend dev
```

### Tests

```powershell
pnpm turbo run test
pnpm --filter @garageledger/backend test
pnpm --filter @garageledger/frontend test
pnpm --filter @garageledger/frontend test:e2e
```

Never commit `.env` / `.env.local`. Never put secrets in `*.example` files.

## Docs

- `docs/PRD.md` — requirements, HIL, agent workstreams
- `docs/tech-stack.md` — architecture (paths mapped in REPO-LAYOUT)
- `docs/PROJECT-CONTEXT.md` — combined context + non-negotiable rules
- `docs/REPO-LAYOUT.md` — `apps/*` / root `tests/*` → current folders
- `CLAUDE.md` — rules for Claude Code agents
