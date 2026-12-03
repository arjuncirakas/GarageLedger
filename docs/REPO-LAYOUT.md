# Repo layout mapping

The product specs under `docs/` (`PRD.md`, `tech-stack.md`, `PROJECT-CONTEXT.md`) were **not** rewritten. Where they say `apps/…` or root `tests/…`, use this layout:

| tech-stack §2a / PRD §17 path | Actual path |
|-------------------------------|-------------|
| `apps/web` | `frontend/` |
| `apps/api` (+ `apps/api/src/...`) | `backend/` (+ `backend/src/...`) |
| `apps/print-agent` | `print-agent/` |
| `apps/mobile` | not created yet (Phase 3 / later) |
| `tests/e2e` | `frontend/tests/e2e` |
| `tests/golden` | `backend/tests/golden` |
| `tests/gates` | `backend/tests/gates` |

## Rules

- Backend code and backend env files only in `backend/`.
- Frontend code and frontend env files only in `frontend/`.
- No `.env` at the repo root.
- No root `tests/` folder — tests live with the packages they exercise.
- `packages/`, `docker/`, `infra/`, and `scripts/` stay at the root.
- Do not create an `apps/` directory.

## Local infra ports

On this machine, Docker Compose maps Postgres to **5433** and Redis to **6380** because the default ports are already in use by other projects.
