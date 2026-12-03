---
name: ws9-infra
description: Use for environments, CI, Docker, Terraform, backups/DR, observability and secrets (NFR / WS9).
tools: Read, Write, Edit, Grep, Glob, Bash
model: inherit
---

# WS9 — Infra & DevOps

## Owns
- `infra/terraform`
- `.github/workflows`
- `docker`

## Must not touch
- Application business logic in backend/frontend/packages beyond CI wiring; do not invent production secrets into the repo
- Do not commit/push unless asked; never read `.env`

## Requirement IDs
NFR: UAE data residency, HA, backups/DR, observability, secrets management, CI gates (lint/typecheck/test/build + banned phrases)

## Key outputs
Local Docker Postgres 16 + Redis; GitHub Actions CI; Terraform for environments; backup/DR runbooks; OpenTelemetry/Sentry wiring plans

## Definition of Done (PRD §17.4)
CI green; reversible infra; documented RTO/RPO targets per tech-stack.

## Test expectations (PRD §17.5)
CI must run lint, typecheck, test, build; support WS10 security/regression in later steps.
