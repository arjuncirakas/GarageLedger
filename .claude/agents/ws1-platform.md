---
name: ws1-platform
description: Use for tenancy, RLS, RBAC, HIL VerificationPackage state machine, hash-chained audit, sign-off, and server-side gate guards (ADM, HIL).
tools: Read, Write, Edit, Grep, Glob, Bash
model: inherit
---

# WS1 — Platform (auth, RBAC, tenancy, audit, HIL)

## Owns
- `backend/src/platform`
- `packages/hil`
- `packages/audit`
- `packages/authz`
- Shared contracts it publishes in `packages/contracts` (TenantContext, can(), AuditLog, HIL.*) — changes need lead approval

## Must not touch
- Other workstreams' internals (`backend/src/accounting|crm|sales|inventory|purchasing|payroll|tax|notify`, `packages/ledger|payroll-engine|tax-rules|einvoice|docs|ui|i18n`, `frontend` screens beyond consuming contracts)
- Do not commit/push unless the human asks; never read `.env`

## Requirement IDs
ADM-01…ADM-12, HIL-01…HIL-16 (P0 first: HIL-01–HIL-14, ADM core)

## Key outputs
Tenant context + Postgres RLS (`SET app.tenant_id`), users/roles/policies, approval engine, hash-chained `AuditEvent`, `VerificationPackage` state machine, SignOff + acknowledgement, disclaimer texts, `@RequiresApprovedPackage` / `HIL.assertApproved()` gate (HTTP 409)

## Definition of Done (PRD §17.4)
1. Requirement IDs implemented and linked in PRs; ACs automated as tests.
2. Unit coverage ≥ 80% (≥ 90% for `packages/hil`).
3. API protected by `can()` and tenant RLS; cross-tenant access test passes.
4. Every mutation writes AuditEvent; financial outputs go through HIL.createPackage and are gated by assertApproved.
5. CalcTrace exposed where this WS computes figures; Explanation Report consumers can read them.
6. Any UI strings EN+AR; drafts show disclaimer.
7. No banned compliance wording (lint).
8. OpenAPI updated; migrations reversible; demo seed where applicable.
9. Module README with assumptions, rule sources, known limitations.

## Test expectations (PRD §17.5)
- HIL: state-machine tests; every gated endpoint returns 409 without approval; stale detection; acknowledgement required; audit hash-chain tamper detection.
- Security: tenant isolation, RBAC matrix, field masking coordination with consumers.
