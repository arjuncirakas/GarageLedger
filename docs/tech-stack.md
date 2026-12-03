# Tech Stack — Workshop ERP for UAE & GCC (v2, human-in-the-loop edition)

Prepared 30 Nov 2026 by the product team. Optimised for: a small team or AI agent team working in TypeScript, multi-tenant SaaS, Arabic RTL, verifiable accounting maths, mandatory human review of every financial output, UAE data residency, and the UAE e-invoicing timeline (1 July 2027 for most SMEs). Companion to PRD.md; combined in PROJECT-CONTEXT.md.

## 1. Guiding principles

1.  **One language end-to-end (TypeScript).** Shared types between web, API and mobile; AI coding tools are strongest here.
2.  **Modular monolith first**, not microservices. One deployable API with clear module boundaries (crm, sales, inventory, purchase, ledger, tax, payroll). Split only when a module needs independent scaling.
3.  **The ledger is sacred.** Double-entry, append-only, invariants tested on every release.
4.  **Compliance as configuration.** VAT rates, VAT 201 box mapping, CT thresholds, gratuity formula parameters, OT multipliers stored as dated rule sets.
5.  **Data stays in the UAE** for UAE tenants; region-per-market later (KSA in-Kingdom when required).
6.  **Human-in-the-loop by construction.** Financial/tax/payroll outputs are *draft packages* with calculation traces; a server-side gate blocks final export, filing packs, ASP and WPS transmission until a named reviewer and approver sign off. The software suggests; people decide.
7.  **No compliance claims in code or copy.** UI strings, emails and docs say “supports/assists”, never “ensures/guarantees”; enforced by a banned-phrases lint.

## 2. Recommended stack

| Layer                | Choice                                                                                                                                                                   | Why                                                                                                                                                                                                                                                                                                                                                          |
|----------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Web app              | **Next.js 15 (App Router) + React + TypeScript**                                                                                                                         | Mature, SSR for fast first load, huge ecosystem; the team’s primary skill set; strongest AI-tooling support.                                                                                                                                                                                                                                                 |
| UI kit               | **Tailwind CSS (logical props:** `ms-`**,** `me-`**,** `ps-`**,** `start-`**,** `end-`**) + shadcn/ui (Radix)**                                                          | Logical properties make RTL work by flipping `dir="rtl"`; Radix handles accessibility and RTL.                                                                                                                                                                                                                                                               |
| i18n                 | **next-intl** (ICU messages), `dir` per locale, Arabic fonts **IBM Plex Sans Arabic** / **Noto Sans Arabic**                                                             | Full EN/AR, plural rules, number/date formatting.                                                                                                                                                                                                                                                                                                            |
| Data grids           | **TanStack Table + TanStack Query**                                                                                                                                      | Fast editable grids for quote/job/invoice lines; caching.                                                                                                                                                                                                                                                                                                    |
| Forms & validation   | **React Hook Form + Zod** (Zod schemas shared with API)                                                                                                                  | One source of truth for validation.                                                                                                                                                                                                                                                                                                                          |
| API                  | **NestJS on Node.js 22 LTS** (REST + OpenAPI; tRPC optional for internal)                                                                                                | Modules, DI, guards for RBAC, interceptors for audit logs. Fastify adapter for speed.                                                                                                                                                                                                                                                                        |
| ORM / SQL            | **Drizzle ORM** + raw SQL for reports                                                                                                                                    | Typed, close to SQL, good with Postgres RLS and `numeric`. (Prisma is fine too, but Drizzle handles RLS session variables and complex reporting SQL more naturally.)                                                                                                                                                                                         |
| Database             | **PostgreSQL 16** (managed: Azure Database for PostgreSQL Flexible Server zone-redundant HA, or Amazon RDS/Aurora Multi-AZ)                                              | ACID, `numeric` money, RLS for tenant isolation, JSONB for config, full-text search incl. Arabic via `pg_trgm`.                                                                                                                                                                                                                                              |
| Multi-tenancy        | **Shared DB, shared schema,** `tenant_id` **on every row + Postgres Row-Level Security**; per-request `SET app.tenant_id`                                                | Cheapest to run, simplest migrations; RLS stops cross-tenant leaks even if app code has a bug. Large tenants can later move to a dedicated DB.                                                                                                                                                                                                               |
| Jobs / queues        | **Redis + BullMQ**                                                                                                                                                       | PDF generation, WhatsApp sends, low-stock scans, e-invoice submission/retries, nightly ledger invariant checks, scheduled reports.                                                                                                                                                                                                                           |
| PDF documents        | **HTML templates (React/Handlebars) → headless Chromium (Playwright) → PDF**                                                                                             | Chromium shapes Arabic correctly (ligatures, RTL, mixed EN/AR) — most PDF libraries (pdfkit, jsPDF) break Arabic. Templates editable per tenant.                                                                                                                                                                                                             |
| Stickers / labels    | **ZPL (Zebra) / TSPL (TSC) generator** in API + **local print agent** (small Go or Electron tray app, or QZ Tray) + PDF fallback at exact label size                     | Thermal printers are standard in UAE workshops; raw ZPL is fast and crisp; Arabic on ZPL printed as a rendered bitmap (render text to image server-side) to avoid font issues. QR via `qrcode` lib.                                                                                                                                                          |
| Mobile (technicians) | **React Native + Expo**, **expo-sqlite / WatermelonDB** offline store, sync API with per-record version vectors                                                          | Shares types/validation with web; offline in workshop bays with poor Wi-Fi. Start as a **PWA** in MVP; native app in Phase 3.                                                                                                                                                                                                                                |
| Auth                 | **better-auth** (self-hosted, Postgres-backed) or **Keycloak**                                                                                                           | Identity data stays in-region (PDPL); TOTP 2FA; OTP via WhatsApp/SMS. Avoid US-only SaaS auth for residency.                                                                                                                                                                                                                                                 |
| Authorization        | Own RBAC tables + **CASL** policies (module × action × scope × field)                                                                                                    | Field-level cost hiding, report-level permissions.                                                                                                                                                                                                                                                                                                           |
| Files                | Azure Blob / Amazon S3 in UAE region, private buckets, signed URLs                                                                                                       | Job photos, PDFs, attachments.                                                                                                                                                                                                                                                                                                                               |
| Search               | Postgres FTS + `pg_trgm` (plate, VIN, names in AR/EN)                                                                                                                    | No extra infra until ~1M vehicles.                                                                                                                                                                                                                                                                                                                           |
| Email                | Amazon SES (me-central-1 supported) or Azure Communication Services                                                                                                      | Transactional mail.                                                                                                                                                                                                                                                                                                                                          |
| WhatsApp             | **Meta WhatsApp Cloud API** direct (or a UAE BSP)                                                                                                                        | Utility templates ≈ AED 0.0576/message to UAE numbers from 1 Oct 2026.                                                                                                                                                                                                                                                                                       |
| E-invoicing          | **Adapter interface** `EInvoiceProvider` → one MoF-accredited ASP API (shortlist: ClearTax, Complyance, Avalara, Zoho, Cygnet, Webtel, Wafeq etc. from the MoF register) | We generate PINT AE-formatted UBL data and validate it; submission happens only after human approval of the batch; the ASP handles Peppol transmission and FTA tax-data reporting. Becoming an ASP ourselves is not realistic (OpenPeppol certification, insurance, UAE entity — MD 168/2026). Same interface later for **ZATCA** (KSA) and **IRP** (India). |
| Payments             | Network International / Telr / Stripe (UAE) pay-links                                                                                                                    | Collect on invoice.                                                                                                                                                                                                                                                                                                                                          |
| Observability        | **OpenTelemetry → Grafana Cloud (or self-hosted LGTM)**, **Sentry** for errors, uptime checks                                                                            | Needed to meet an aggressive SLA.                                                                                                                                                                                                                                                                                                                            |
| CI/CD                | GitHub Actions → container registry → deploy                                                                                                                             | Tests incl. ledger invariants and tax golden files must pass.                                                                                                                                                                                                                                                                                                |
| Infra as code        | **Terraform**                                                                                                                                                            | Reproducible environments; DR rebuild in another region.                                                                                                                                                                                                                                                                                                     |
| Runtime              | **Azure Container Apps** or **AWS ECS Fargate** (containers), no Kubernetes initially                                                                                    | Low ops burden for a small team.                                                                                                                                                                                                                                                                                                                             |
| Monorepo             | **pnpm + Turborepo** — layout in §2a                                                                                                                                     | Shared code; clear ownership per workstream for parallel agents.                                                                                                                                                                                                                                                                                             |
| Testing              | Vitest (unit), Playwright (E2E incl. Arabic screenshots), property-based tests (fast-check) for ledger and payroll maths, PDF text-extraction tests for disclaimers      | Evidence of diligence on money maths and HIL gates.                                                                                                                                                                                                                                                                                                          |
| HIL & audit          | `packages/hil` (XState or hand-written state machine), `packages/audit` (append-only table + SHA-256 hash chain, verified nightly), `packages/calc-trace`                | Sign-off workflow, tamper-evident trail, explainable numbers.                                                                                                                                                                                                                                                                                                |

## 2a. Monorepo layout and workstream ownership (see PRD §17)

    apps/
      web/            WS7  Next.js EN/AR UI, HIL review workspace
      api/            NestJS modular monolith
        src/platform/   WS1  tenancy, auth, RBAC, approvals, HIL endpoints
        src/accounting/ WS2  GL, bank rec, financial reports
        src/crm/ src/sales/          WS3
        src/inventory/ src/purchasing/ WS4
        src/payroll/    WS5
        src/tax/        WS6
        src/notify/     WS8
      mobile/         (Phase 3) technician app
      print-agent/    WS8  local ZPL/TSPL print bridge
    packages/
      contracts/      shared TS + Zod interfaces (lead-owned; changes need review)
      hil/ audit/ authz/            WS1
      ledger/                       WS2
      payroll-engine/               WS5
      tax-rules/ calc-trace/ einvoice/  WS6
      docs/ (PDF/Excel renderers)   WS8
      ui/ i18n/                     WS7
      api-client/                   generated from OpenAPI
    infra/terraform  .github/workflows  docker/   WS9
    tests/e2e  tests/golden  tests/gates          WS10

## 3. Hosting & data residency

- **Primary region:** Azure **UAE North** (Dubai, 3 AZs) or AWS **Middle East (UAE) me-central-1** (3 AZs). Both keep data at rest in the UAE.
- **Hard lesson from 2026:** Reuters/DCD reported that objects (drone strikes) hit AWS UAE data centres in March 2026; AWS later said it could not restore resources hosted exclusively in one AZ (mec1-az2) and Bahrain was also affected. Design for it:
  - Zone-redundant/Multi-AZ database and containers, never single-AZ.
  - Encrypted, immutable backups copied daily to a **second provider or second region** (e.g. primary Azure UAE North + backups to AWS me-central-1, or vice versa; or Azure UAE Central for DR where permitted). If backups go outside the UAE, cover it in the customer DPA under PDPL transfer safeguards.
  - Quarterly restore drills; documented RTO ≤ 4 h, RPO ≤ 15 min.
- **KSA tenants (Phase 4):** host in-Kingdom (e.g. a Saudi cloud region) if the customer or sector requires; Saudi PDPL restricts transfers outside the Kingdom.
- **India tenants:** Mumbai/Hyderabad region; DPDP Act full obligations from 13 May 2027.

## 4. Accounting engine design (packages/ledger)

- **Tables:** `accounts`, `journal_entries` (header: tenant, date, period, source_type, source_id, status, reversal_of), `journal_lines` (account, debit, credit, amount_fc, currency, fx_rate, branch, cost_centre, tax_code, party_id).
- **Posting rules:** each document type has a pure function `post(doc) → JournalLine[]`, e.g. Sales invoice: Dr AR (gross) / Cr Labour revenue, Cr Parts revenue / Cr VAT output; COGS: Dr COGS / Cr Inventory (or WIP if issued earlier). Rules are configurable per tenant via account mappings (not code).
- **Invariants (enforced in a DB transaction + nightly check):** Σdebit = Σcredit per entry; no posting into locked period; AR/AP/Inventory control = sub-ledger totals; documents and journals never deleted — void creates a reversing entry.
- **Money:** `numeric(18,4)` in DB, decimal.js (or `big.js`) in TS; never floats. Round per line to 2 dp for documents, VAT per-line vs per-invoice rounding configurable (FTA accepts either if consistent).
- **Numbering:** gapless sequences per (tenant, branch, doc type, fiscal year) using a counter row locked `FOR UPDATE` inside the posting transaction.
- **Periods:** monthly periods with open/soft-close/locked states.
- **Reports:** SQL over journal_lines with materialised monthly balances per account/dimension for speed; drill-down by `source_type/source_id`.
- **Tax engine (packages/tax-rules):** dated rule sets (`valid_from/valid_to`) for VAT codes→VAT 201 boxes, CT thresholds (AED 375,000; SBR ≤ AED 3m to 31 Dec 2029), and country packs (UAE, KSA, BH, OM, IN). Golden-file tests: sample transactions → expected VAT 201.
- **Payroll engine:** pure functions for OT, gratuity (Art. 51), leave salary, air ticket accrual with parameters per tenant; property-based tests (e.g. gratuity never \> 24 × last basic).
- **FTA Audit File (FAF)** and **WPS SIF** exporters as separate formatters with fixture tests per bank format.

## 5. E-invoicing integration design

    SalesInvoice (issued) ─► buildPintAe(invoice) ─► validate (schematron/PINT AE rules) ─► HIL draft batch ─► reviewer/approver sign-off
         │                                              │
         ▼                                              ▼
     lock document                         EInvoiceProvider.submit() [BullMQ job, idempotency key]
                                                        │
                         webhook/poll ◄─────────────────┘
                         status: Submitted → Delivered/Accepted → Reported | Rejected(reason)

- **Gate:** `submit()` is only callable with an `APPROVED_FINAL` HIL package id (e-invoice batch); the API checks `HIL.assertApproved` and records the approver and acknowledgement. No background auto-submission unless the tenant admin enables an explicit, acknowledged auto-submit policy for approved invoice templates (logged per send).
- Store raw XML/JSON, ASP message ID, timestamps, and responses (5+ years).
- Rejections surface in an “E-invoice exceptions” queue; fix by credit note + reissue.
- Capture buyer Peppol ID/TRN at customer creation; B2C invoices flagged out-of-scope but full data retained.
- Inbound supplier e-invoices → purchase bill inbox (auto-match to PO/GRN).

## 6. Human-in-the-loop (HIL) architecture

     Source data (invoices, bills, payroll inputs, bank lines)
            │
            ▼
     Generator (pure fn) + RuleSet.get(date, tenant)  ──► CalcTrace[] per figure
            │
            ▼
     VerificationPackage v1  [DRAFT_SYSTEM_GENERATED]  (snapshot + input hash + rule versions)
            │  watermark + disclaimer on every render/export
            ▼
     Reviewer workspace ─ comments, manual adjustments (logged), checklist
            │  acknowledgement checkbox (unticked by default) + named sign-off
            ▼
     [VERIFIED] ──► Approver sign-off ──► [APPROVED_FINAL]
            │
            ▼
     HIL.assertApproved() gate ──► final export / ASP submit / WPS SIF / period lock / post journals
            │
            ▼
     [SUBMITTED / EXPORTED_FINAL]  — any later source change ⇒ STALE ⇒ re-review

- **Enforcement point:** a NestJS guard/decorator `@RequiresApprovedPackage(purpose)` on every final-export/submit/lock endpoint, plus a DB constraint (submission rows require a FK to an approved, non-stale package version).
- **Rendering:** `DocumentRenderer` refuses to render without a watermark unless passed a sign-off record; footer disclaimer always included (EN/AR texts versioned in `DisclaimerText`).
- **Calc traces:** generators return `{ value, trace }`, never bare numbers; the trace stores formula text, expression, inputs with source references, rule-set id/version, legal reference and rounding. The UI “How was this calculated?” and the Explanation Report read from the same traces.
- **Rule sets:** `packages/tax-rules` holds versioned JSON rule sets with effective dates, source URLs and legal references; a release with new rule sets emits `RuleChangeNotice`s; tenants confirm before new drafts use them; old packages keep their versions.
- **Audit:** append-only `audit_events` table (no UPDATE/DELETE grants for the app role), each row hashing the previous; nightly verifier; export for auditors.
- **Copy lint:** CI step scanning i18n files, templates and docs for banned phrases (“ensures compliance”, “guaranteed accurate”, “FTA approved calculations”, etc.).

## 7. Security checklist

RLS + per-request tenant context; CASL policies on every endpoint; rate limiting; audit log; 2FA for finance roles; KMS/Key Vault secrets; encrypted backups; dependency + container scanning; OWASP ASVS L2; yearly external pen test before selling to larger groups; DPA template; incident-response runbook (PDPL breach notification).

## 8. Build vs. base-on-open-source (honest alternative)

**ERPNext / Frappe** (open source) already has double-entry accounting, UAE VAT, Arabic, HR/payroll and a community UAE localisation. Building the garage layer on Frappe could cut 40–60% of the accounting/payroll effort (estimate), but it means Python/Frappe instead of a TypeScript stack, and less control over UX, HIL gating and multi-tenant SaaS economics. **Recommendation:** build the custom TypeScript stack (above) for a long-term SaaS product; choose Frappe/ERPNext only if the first client needs everything (incl. payroll) live in under 3 months.

## 9. Rough infrastructure cost (estimate, early stage)

Managed Postgres HA (small), 2–3 small containers, Redis, blob storage, monitoring, email: roughly USD 300–600/month for the first ~20 tenants (estimate — check the provider calculator; Mordor Intelligence notes UAE sovereign-cloud hosting can carry ~30% premium over global rates).
