# Claude Code agent teams — GarageLedger

The **lead session** runs the build order in PRD §17.3 (steps 0 to 5). **Builders work in parallel only within a step.** Cross-workstream changes go through `packages/contracts` and need lead approval.

## Build order (PRD §17.3)

| Step | Parallel workstreams | Exit gate |
|------|----------------------|-----------|
| 0 | WS9 repo/CI/Docker; WS1 contracts skeleton; WS10 test harness | CI green on empty modules |
| 1 | WS1 HIL/RBAC/audit; WS2 ledger; WS6 RuleSet+CalcTrace; WS7 RTL shell; WS8 PDF watermark | Ledger invariants + HIL gate unit tests |
| 2 | WS3 CRM/quotes/jobs/invoices; WS4 inventory/purchasing; WS7 screens | Quote→job→invoice→journal E2E; stock = GL |
| 3 | WS2 reports + bank rec; WS6 VAT/CT; WS7 HIL workspace; WS8 Explanation Report | VAT golden files; reviewer sign-off E2E |
| 4 | WS5 payroll/WPS; WS6 PINT AE + ASP; WS8 stickers + WhatsApp | Gratuity/OT golden; WPS + ASP gates |
| 5 | WS9 prod infra/DR; WS10 security + regression; pilot migration | MVP exit criteria (PRD §10) |

## Agents

| File | Role |
|------|------|
| `ws1-platform.md` … `ws10-qa-compliance.md` | Builders (Read, Write, Edit, Grep, Glob, Bash) |
| `code-reviewer.md` | Security / HIL / RLS / banned phrases — **read-only** |
| `code-quality.md` | Duplication, naming, conventions — **read-only** |
| `performance-checker.md` | N+1, pagination, indexes, render cost — **read-only** |

Reviewers must not edit files; they report Critical, Warnings, and Suggestions.
