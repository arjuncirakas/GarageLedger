# GarageLedger — Build status

## Current step

**Step 0 complete.** Scaffold, production tooling, and approved Claude Code plugins are in place. **Do not build product features until Step 1 starts.**

**Next: Step 1** (PRD §17.3), in parallel:

| Workstream | Focus |
|------------|--------|
| **WS1** | Platform + HIL core (tenancy, RLS, RBAC, audit, VerificationPackage) |
| **WS2** | Ledger engine (`packages/ledger`, pure package) |
| **WS6** | RuleSet + CalcTrace packages |
| **WS7** | Design system + RTL shell + i18n |
| **WS8** | PDF renderer with watermark |

## Commands

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm test
pnpm coverage
pnpm build
pnpm audit --audit-level high
pnpm check:layout
gitleaks detect --no-git=false

# Dev (Postgres 5433 / Redis 6380 via docker/compose.yaml)
pnpm --filter @garageledger/backend dev
pnpm --filter @garageledger/frontend dev
```

Health checks: `http://localhost:3001/health`, `http://localhost:3000/en`.

## Claude Code agents

See `.claude/agents/README.md`. Builder agents: `ws1-platform` … `ws10-qa-compliance`. Reviewers (read-only): `code-reviewer`, `code-quality`, `performance-checker`.

Lead session owns the build order; builders work in parallel **only within a step**. Cross-workstream changes go through `packages/contracts`.

## Definition of Done (PRD §17.4)

1. Requirement IDs implemented and linked in PRs; ACs automated as tests.
2. Unit coverage ≥ 80% (≥ 90% for `packages/ledger`, `packages/payroll-engine`, `packages/tax-rules`, `packages/hil`).
3. API protected by `can()` and tenant RLS; cross-tenant access test passes.
4. Every mutation writes an AuditEvent; financial/tax/payroll outputs go through HIL and are gated by `HIL.assertApproved` for final use.
5. Every computed figure exposes a `CalcTrace`.
6. Screens work in EN and AR (RTL); draft outputs show disclaimer/watermark.
7. No wording says the product “ensures”, “guarantees”, or “certifies” compliance (banned-phrases lint).
8. OpenAPI updated; migrations reversible; demo seed data.
9. Module README with assumptions, rule sources, and known limitations.

## Tooling added in Step 0

- Husky + lint-staged + commitlint
- Gitleaks (+ CI)
- CodeQL, Semgrep, Dependabot, pnpm audit
- Coverage gates (Vitest v8)
- Helmet + Nest throttler; Next.js security headers
- Lighthouse CI budgets; k6 search placeholder; ZAP baseline (needs `STAGING_URL`)
- Sentry / OTEL env placeholders only
