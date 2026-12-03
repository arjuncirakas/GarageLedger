# PROJECT CONTEXT — Workshop ERP for UAE & GCC (GarageLedger, working name)

Single-file project context combining the PRD (v2), the tech stack (v2) and the non-negotiable human-in-the-loop (HIL) and liability rules. Intended to be pasted as context for an AI agent team. Builder is referred to as "the vendor" / "the product team". Prepared 30 Nov 2026.

## A. Non-negotiable rules for every agent and every module

1. **Suggest, never decide.** Every financial, tax, payroll and statutory output (financial statements, VAT 201, CT pack, payroll, overtime, gratuity, leave salary, air ticket and other provisions, WPS SIF, e-invoice submissions, bank reconciliations, period/year close, final settlements, exports of these) is a `VerificationPackage` in state `DRAFT_SYSTEM_GENERATED` until a named Reviewer (CA / accountant / tax agent / authorised user) verifies it and an Approver approves it.
2. **Server-side gates.** No final export, filing pack, ASP submission, WPS file, payroll posting, provision posting or period lock without `HIL.assertApproved()`; return HTTP 409 otherwise. The system never files with the FTA or submits to an ASP/bank/WPS agent without a human-initiated action on an approved package.
3. **Acknowledgement.** Sign-off requires an unticked-by-default checkbox with versioned wording; store user, name, role, qualification, timestamp, IP, package version/hash, notes.
4. **Disclaimer everywhere drafts appear:** "System-generated values. Must be verified by a qualified accountant/CA before use. Not tax, legal or financial advice." (EN + AR) as a screen banner, PDF watermark + footer, export header/footer and email note.
5. **Explainable numbers.** Every computed figure carries a `CalcTrace` (formula, inputs with sources, rule-set id/version/effective dates, legal reference, rounding, explanation) and appears in an Explanation Report.
6. **Immutable audit trail** (append-only, hash-chained) of who created, changed, reviewed, approved, exported or submitted what.
7. **Versioned rules** with effective dates and Rule Change Notices that the client must confirm; the vendor uses reasonable efforts to update rules and gives no guarantee of timeliness or completeness.
8. **Wording:** the product "supports/assists" compliance; never write "ensures", "guarantees" or "certifies" compliance or accuracy anywhere (UI, docs, emails, marketing). Support SLAs are response targets, not resolution guarantees (the RFP's 10-minute resolution demand is not accepted).
9. **Honest limit:** these measures reduce, but cannot fully eliminate, vendor liability (gross negligence, wilful misconduct, mandatory law and software defects remain risks). Contracts (ToS/EULA, SLA, DPA) must be reviewed by a UAE-qualified lawyer; operate through a company entity; carry professional indemnity insurance.

## B. Where to find things
- Part 1 = PRD (requirements, HIL module §4.0, data model §6, legal §16, agent-team workstreams/contracts/build order/DoD/tests §17).
- Part 2 = Tech stack (architecture, monorepo ownership, HIL architecture, ledger and e-invoicing design).

---

# Part 1 — Product Requirements Document (v2)
## 0. Document control

| Item | Value |
|---|---|
| Product (working name) | GarageLedger — Workshop ERP for UAE automotive service centres |
| Version | 2.0 (build-ready draft; adds human-in-the-loop verification, liability protection and agent-team build plan) |
| Date | 30 Nov 2026 (IST) |
| Source | Client RFP "ERP requirements" (13 sections, 5 pages) from a UAE automotive workshop |
| Primary market | UAE; then KSA, Oman, Bahrain, Qatar, Kuwait |
| Secondary market | India |
| Status | Draft for review by the product team, the first client, and a UAE-qualified lawyer and tax agent |

**How to use this PRD.** Every requirement has an ID (e.g. `JOB-04`). Priority: **P0** = MVP / contract must-have, **P1** = Phase 2, **P2** = later. Acceptance criteria (AC) are written so they can be turned directly into tests. Items marked *[Confirm with client]* are open questions (Section 15). Legal/tax rules quoted here were checked against official sources on 30 Nov 2026 but must be re-validated by a UAE tax agent before go-live; nothing in this document is legal, tax or financial advice.

**Core product principle (applies to every section):** the product is a record-keeping and calculation-*support* tool. Every financial, tax, payroll and statutory output is a **system-generated draft** that a qualified human (CA / accountant / tax agent / authorised user) must review, verify and sign off before it is used, exported as final, filed or submitted. The product never files, submits or pays anything on its own. See Section 4.0 (HIL module) and Section 16 (legal and contractual protections).

**Reading guide for AI coding agents:** Section 4 = functional requirements per module; Section 6 = data model; Section 17 = parallel workstreams, interface contracts, build order, definition of done and test expectations. A combined single-file version lives in `PROJECT-CONTEXT.md`.

## 1. Vision and problem

### 1.1 What the RFP actually is
The source PDF is a buyer's requirement list from a **UAE automotive service workshop / garage** (it refers to job cards, estimates, spare parts, labour charges, and stickers with vehicle registration details and service history). It asks one vendor to provide: full accounting, quotations → job orders, invoices from estimates/job cards, vehicle-history sticker printing, purchase control with approval, low-stock alerts, user permissions, payroll + overtime, UAE gratuity/leave/air-ticket provisions, UAE VAT + Corporate Tax reporting, customisation, transparent pricing, and very aggressive support (target resolution 10 minutes — not accepted as a commitment; see SUP-02 and Section 16.3).

### 1.2 Problem
UAE workshops typically run operations in one tool (or paper/Excel), accounting in another (Tally, Zoho Books, QuickBooks), and payroll in a third (or Excel). This causes double entry, VAT errors, unbilled labour/parts, no stock control, and month-end pain. From **1 July 2027** businesses with revenue under AED 50m must also be live on UAE e-invoicing for B2B sales (MD 244/2025 as amended), which forces a system decision in the next 6–7 months. Owners and their accountants also need to be able to *see and check* how every number was produced, because the business (not the software vendor) remains responsible for its filings.

### 1.3 Vision
One bilingual (English/Arabic) system where a car's journey — enquiry → estimate → approval → job card → parts → invoice → payment → service sticker — automatically produces draft books, VAT figures and payroll costs with no re-typing — each with a transparent calculation trail and a mandatory human review and sign-off step — and that supports the UAE e-invoicing process.

### 1.4 Goals (first 12 months)
- G1: Go live with the first client (the RFP issuer) within 4 months of contract (MVP).
- G2: Zero duplicate data entry between quotation, job card, invoice and ledger.
- G3: VAT 201 draft figures reproducible from transactions with a full audit trail, reviewed and signed off by the client's accountant/tax agent.
- G4: E-invoicing integration with an MoF-accredited ASP available before 1 July 2027 (each submission approved by an authorised user).
- G5: 10 paying workshops on the multi-tenant SaaS by month 12 (target, not a forecast).

### 1.5 Non-goals (v1)
- Becoming an e-invoicing Accredited Service Provider ourselves (requires OpenPeppol certification, insurance, UAE entity, etc. — MD 168/2026). We integrate with one.
- Dealer DMS features for OEM franchises (warranty claims to OEM, OEM parts catalogues).
- Full HRMS (recruitment, performance reviews, visas/PRO).
- Providing tax, legal, accounting or payroll *advice*, or acting as the client's tax agent.
- Automatic, unattended filing of VAT/CT returns, WPS salary files or e-invoices. Every such action requires an explicit human approval (HIL-05).
- Any guarantee that outputs are accurate or compliant; the product *supports* and *assists* compliance work done by the client and its advisers.
- Manufacturing, project accounting, consolidation of many legal entities (P2 at earliest).

## 2. Personas

| ID | Persona | Goals | Pain today |
|---|---|---|---|
| P1 | Owner / GM (often expat, South Asian or Arab owner of a 5–40 staff workshop) | Know profit, cash, who owes what; control approvals; get support for compliance work | No single view; surprises at VAT time |
| P2 | Service Advisor / Front desk | Create estimate fast, get approval, open job card, update customer | Re-typing between quote, job, invoice; chasing approvals by phone |
| P3 | Technician | See assigned jobs, record time/parts, add photos | Paper job cards, not credited for hours |
| P4 | Storekeeper / Purchaser | Issue parts to jobs, reorder in time, track POs | Stock-outs; parts issued but not billed |
| P5 | Accountant / CA / tax agent (in-house or outsourced firm) — **the Reviewer** | Review system drafts, verify, adjust, sign off; file VAT/CT on EmaraTax themselves | Manual journals, Excel gratuity, no audit trail of how numbers were made |
| P6 | HR / Payroll officer | Monthly payroll, overtime, WPS SIF file, leave | Excel; WPS rejections |
| P7 | Customer (individual or fleet/company) | Clear quote, approve remotely, know when car is ready, get invoice | Calls, no history |
| P8 | Super-admin (us) | Onboard tenants, monitor, support | — |

## 3. Scope overview

| Module | Code | MVP (P0) | Phase 2 (P1) | Later (P2) |
|---|---|---|---|---|
| **Human-in-the-loop verification & sign-off** | **HIL** | **✓ (all financial outputs)** | reviewer firm portal | e-signature (UAE PASS) |
| Tenant, branches, users & permissions | ADM | ✓ | multi-branch consolidation | SSO |
| Customers & vehicles (CRM) | CRM | ✓ | reminders | loyalty |
| Quotations / estimates | QUO | ✓ | online approval link | e-signature |
| Job cards / work orders | JOB | ✓ | technician app (offline) | bay scheduling board |
| Sales invoicing, receipts, credit notes | SAL | ✓ | e-invoicing via ASP | ZATCA (KSA) |
| Inventory & low-stock alerts | INV | ✓ | barcode, batch, stock count app | multi-warehouse transfer |
| Purchase requests, POs, GRN, supplier bills | PUR | ✓ | 3-way match | supplier portal |
| General ledger & accounting core | GL | ✓ | multi-currency revaluation | consolidation |
| Banking & reconciliation | BNK | manual rec | statement import & auto-match | bank feeds |
| Financial reports | REP | TB, P&L, BS, GL, AR/AP ageing | cash flow (indirect), custom report builder | BI export |
| Tax: VAT & Corporate Tax | TAX | VAT 201 report, tax invoice rules | CT computation pack, FAF export | KSA/Oman/Bahrain packs |
| Payroll & overtime | PAY | — (manual journal) | ✓ full + WPS SIF | Saudi Mudad/GOSI |
| Employee provisions (gratuity, leave, air ticket) | PRV | — | ✓ | — |
| Sticker printing (vehicle history) | STK | ✓ | QR to customer history page | — |
| Notifications (WhatsApp/SMS/email) | NOT | email | WhatsApp Business | marketing campaigns |
| Customer portal | POR | — | ✓ | — |
| Support & customisation management | SUP | ticket intake | SLA dashboard | — |
| AI assistant | AI | — | — | estimate drafting, anomaly detection |

**Note on payroll:** The client RFP requires payroll and gratuity (sections 8–9). If the contract demands them at go-live, move PAY and PRV into MVP and push the job-card technician app out. *[Confirm with client]*

## 4. Functional requirements

### 4.0 HIL — Human-in-the-loop verification & liability protection (cross-cutting, P0)

**Purpose.** Make it impossible for any financial, tax, payroll or statutory output to be used as final, exported as final, filed, or submitted to the FTA, an ASP, a bank/WPS agent or anyone else without a named, qualified human reviewing and approving it — and make every computed number explainable. This module is built **first** (with ADM/audit) because every other financial module depends on it.

#### 4.0.1 Outputs in scope ("Verifiable Outputs")
Trial balance, P&L, balance sheet, cash flow, GL/AR/AP reports used for statutory purposes, period close, year-end close, VAT 201 draft, VAT audit report, FTA Audit File, Corporate Tax computation pack, payroll run, overtime calculations, payslips, WPS SIF file, final settlements, gratuity / leave salary / air-ticket / other provision runs and journals, e-invoice submissions to the ASP, bank reconciliations, opening balance imports, exchange revaluations, depreciation runs, and any export of the above.

#### 4.0.2 Lifecycle states

| State | Meaning | Allowed next |
|---|---|---|
| `DRAFT_SYSTEM_GENERATED` | Produced by the system; carries disclaimer watermark | `IN_REVIEW`, `DISCARDED` |
| `IN_REVIEW` | Assigned to a Reviewer; reviewer may add notes, request changes, record adjustments | `CHANGES_REQUESTED`, `VERIFIED` |
| `CHANGES_REQUESTED` | Preparer must fix source data and regenerate (new version) | `DRAFT_SYSTEM_GENERATED` (new version) |
| `VERIFIED` | Reviewer has checked figures and signed the acknowledgement | `APPROVED` (by Approver), `IN_REVIEW` (reopen) |
| `APPROVED_FINAL` | Authorised approver (may be same person if tenant policy allows) approves use/filing/submission | `SUBMITTED` / `EXPORTED_FINAL`, `SUPERSEDED` |
| `SUBMITTED` / `EXPORTED_FINAL` | Human-triggered submission to ASP/WPS agent or final export; external reference stored | `SUPERSEDED` (by correction) |
| `SUPERSEDED` / `DISCARDED` | Kept read-only forever for audit | — |

#### 4.0.3 Requirements

| ID | Pri | Requirement |
|---|---|---|
| HIL-01 | P0 | Every Verifiable Output is a versioned **Verification Package**: output snapshot (frozen data + PDF/Excel render), input data hash, rule-set versions used, calculation trace (HIL-08), generator version, preparer, created timestamp. Regenerating creates a new version; old versions are kept. |
| HIL-02 | P0 | Roles: **Preparer** (creates/regenerates), **Reviewer** (CA / accountant / tax agent / authorised user — profile records name, qualification/membership no. and firm optional, e.g. ICAI/ACCA/CPA/FTA-registered tax agent no.), **Approver** (owner/finance manager). Tenant policy sets whether Reviewer ≠ Preparer is mandatory (default: yes for VAT, CT, payroll, WPS, e-invoice batches). |
| HIL-03 | P0 | **Named sign-off** captured on `VERIFIED` and `APPROVED_FINAL`: user ID, full name, role, qualification (if recorded), timestamp (UTC stored, Asia/Dubai shown), IP/device, package version + hash, free-text notes, and the exact acknowledgement text version they accepted. |
| HIL-04 | P0 | **Digital acknowledgement checkbox** (unticked by default, cannot be pre-ticked or bulk-ticked) before sign-off, with wording per Section 4.0.4. The button stays disabled until ticked. |
| HIL-05 | P0 | **Hard gates:** no final export, filing pack, print without watermark, ASP submission, WPS SIF download, payroll payment file, period lock, or posting of provision/payroll journals as final until the package is `APPROVED_FINAL`. Enforced server-side in the API (not only UI). The system never calls the FTA, ASP, bank or WPS agent without a human-initiated action on an approved package. |
| HIL-06 | P0 | Any change to underlying data after `VERIFIED`/`APPROVED_FINAL` (e.g. a back-dated invoice in the period) marks the package **STALE**, notifies Reviewer and Approver, and blocks further submission until re-reviewed. |
| HIL-07 | P0 | Review workspace: side-by-side summary, drill-down to every source transaction, exception list (e.g. invoices without TRN, negative stock, unreconciled items, employees with missing basic salary), reviewer checklist per output type (configurable), comments thread, and recorded manual adjustments (each with reason, shown separately from system values). |
| HIL-08 | P0 | **Calculation transparency** for every computed figure: formula (human-readable and machine form), all inputs with source links, rule-set ID + version + effective dates, legal/regulatory reference (e.g. "Federal Decree-Law 33/2021 Art. 51(2)"), rounding applied, and a plain-language explanation. Available on screen ("How was this calculated?") and as an **Explanation Report** PDF/Excel appended to each package. |
| HIL-09 | P0 | **Immutable audit trail**: append-only event log of create/edit/regenerate/review/comment/adjust/verify/approve/reject/export/submit with before/after values; hash-chained (each event stores hash of previous) so tampering is detectable; exportable for auditors; retained ≥ 5 years (configurable longer); no role (including vendor staff) can edit or delete events. |
| HIL-10 | P0 | **Disclaimer watermark/banner** (Section 4.0.4) on: every screen showing a Verifiable Output in DRAFT/IN_REVIEW/VERIFIED states (persistent banner), every PDF (diagonal watermark "DRAFT — SYSTEM-GENERATED — NOT VERIFIED" until approved; footer disclaimer always), every Excel/CSV export (first rows + sheet header/footer), every email that attaches such output. After `APPROVED_FINAL`, the watermark is replaced by a sign-off stamp ("Reviewed and approved by <name>, <role>, on <date>") but the footer disclaimer remains. |
| HIL-11 | P0 | Arabic versions of all disclaimer and acknowledgement texts (reviewed by a translator/lawyer); text versions stored and referenced by ID in sign-offs. |
| HIL-12 | P0 | First-login and annual **Terms acknowledgement** for each tenant admin and every Reviewer/Approver (ToS/EULA version, no-advice clause, client-responsibility clause); stored with timestamp. |
| HIL-13 | P0 | Tax-rule versioning & change notices: see TAX-07; a rule-set update shows a **Rule Change Notice** (what changed, effective date, official source link) which the tenant's Reviewer must **confirm** before the new rule set is applied to that tenant's new drafts (old drafts keep their old rule versions). Unconfirmed notices are shown as a banner. The client is responsible for confirming whether a rule update applies to them. |
| HIL-14 | P0 | Dashboard "Awaiting verification": all packages by state, age, due dates (VAT return due date, WPS cycle, ASP timelines) — reminders only; the system does not file. |
| HIL-15 | P1 | External reviewer access: accounting firm users can be invited across multiple client tenants with reviewer-only rights. |
| HIL-16 | P2 | Qualified e-signature (e.g. UAE PASS digital signature) for sign-off. |

**AC (HIL):**
- Calling the ASP submit endpoint, WPS SIF download endpoint or "final export" endpoint for a package not in `APPROVED_FINAL` returns HTTP 409 and writes an audit event; tested for every Verifiable Output type.
- The acknowledgement checkbox is unticked on every load; the API rejects a sign-off request without `acknowledgement_text_id` and `acknowledged=true`.
- Every PDF of a DRAFT package contains the watermark and footer disclaimer in the selected language(s); a visual regression test checks presence.
- Editing a posted invoice date into a VERIFIED VAT period sets the VAT package to STALE within 1 minute and blocks submission.
- For any figure on the gratuity report, "How was this calculated?" shows formula, inputs (join date, last basic, unpaid days), rule version and "FDL 33/2021 Art. 51".
- Tampering with one audit row (test DB) is detected by the hash-chain verifier.

#### 4.0.4 Suggested disclaimer and acknowledgement wording (to be reviewed by a UAE lawyer)

**Short banner / watermark (screens, PDF footer, exports):**
> "System-generated values. Must be verified by a qualified accountant/CA before use. Not tax, legal or financial advice."

Arabic (draft, to be verified by a legal translator): «قيم مُولَّدة آلياً من النظام. يجب التحقق منها من قِبل محاسب مؤهل/محاسب قانوني قبل الاستخدام. لا تُعد استشارة ضريبية أو قانونية أو مالية.»

**PDF/Excel long footer (Explanation Report and all Verifiable Outputs):**
> "This document was automatically generated by [Product] from data entered by the user and from tax/payroll rule settings confirmed by the user as at [rule version/date]. The figures are suggested calculations only and may contain errors arising from data, configuration, rule interpretation or software defects. They must be independently reviewed and verified by a qualified accountant, chartered accountant or registered tax agent before being relied upon, filed with any authority, submitted to any service provider or used for payment. [Vendor] does not provide tax, legal, accounting or financial advice. Responsibility for the accuracy of data and for all filings, payments and compliance obligations rests with the user/business."

**Reviewer acknowledgement checkbox (sign-off):**
> "☐ I confirm that I have reviewed this system-generated [output type] for [period], verified the figures and underlying data to the extent I consider necessary, recorded any adjustments, and I approve it for [use / filing / submission]. I understand the values were produced automatically by software, that the software vendor does not provide professional advice, and that the business and its advisers remain responsible for its accuracy and for any filing or submission."

**Submission confirmation (ASP / WPS / final export):**
> "☐ I authorise [Product] to transmit this approved [e-invoice batch / SIF file] on behalf of [Company]. I confirm it has been reviewed and approved and that [Company] is responsible for its content."

### 4.1 ADM — Tenancy, organisation, users and access control (RFP §7)

| ID | Pri | Requirement |
|---|---|---|
| ADM-01 | P0 | Tenant = one legal entity (company) with TRN, CT TRN, trade licence no., address (EN/AR), logo, fiscal year, base currency AED. |
| ADM-02 | P0 | Branches under a tenant, each with its own document number series, warehouse(s), and optional cost centre. |
| ADM-03 | P0 | Users with roles; a role = set of permissions. Permission grain: module × action (`view`, `create`, `edit`, `approve`, `delete/void`, `export`, `print`) × scope (own branch / all branches / own records). |
| ADM-04 | P0 | Report-level permissions: each financial report can be granted/denied per role (RFP: "restrict access to… financial reports"). |
| ADM-05 | P0 | Field-level hiding of cost price and margin for roles (e.g. technicians/advisors must not see part cost). |
| ADM-06 | P0 | Pre-built roles: Owner, Manager, Service Advisor, Technician, Storekeeper, Purchaser, Accountant, HR/Payroll, Read-only Auditor. Editable. |
| ADM-07 | P0 | Approval rules engine: configurable per document type (quotation discount > X%, PO amount > X AED, credit note, journal entry, payroll run) with 1–3 approval levels. |
| ADM-08 | P0 | Immutable, hash-chained audit log of every create/edit/approve/void/export/submit with user, timestamp (UTC stored, Asia/Dubai shown), old/new values, IP/device — shared with HIL-09. |
| ADM-12 | P0 | Built-in roles **Reviewer (Accountant/CA/Tax agent)** and **Approver** with qualification fields; segregation-of-duties policy (Preparer ≠ Reviewer) configurable per output type. |
| ADM-09 | P0 | Login: email/phone + password, mandatory 2FA (TOTP or WhatsApp/SMS OTP) for Owner/Accountant roles. Session timeout configurable. |
| ADM-10 | P0 | UI language per user: English or Arabic (full RTL). Document print language per document: EN, AR, or bilingual. |
| ADM-11 | P1 | Multi-branch consolidated reports; inter-branch stock transfers. |

**AC (ADM):**
- Given a Technician role, when they open a job card, then part cost and margin columns are not returned by the API (not just hidden in UI).
- Given a PO of AED 12,000 and a rule "PO > 10,000 needs Manager approval", the PO cannot be sent to the supplier until approved; the approval is in the audit log.
- Deleting a posted financial document is impossible for every role; only void/reverse with a reason is allowed.

### 4.2 CRM — Customers and vehicles

| ID | Pri | Requirement |
|---|---|---|
| CRM-01 | P0 | Customer: individual or company; name EN/AR, mobile (E.164, +971 default), email, TRN (validated 15-digit format for UAE), billing address, credit limit, payment terms, customer type (cash, credit, insurance, fleet). |
| CRM-02 | P0 | Vehicle: plate (emirate/code/number — e.g. Dubai, code "A", number), VIN/chassis (17 chars, check digit warning only), make, model, year, colour, engine no., odometer history, owner (customer), optional driver. |
| CRM-03 | P0 | One customer ↔ many vehicles; vehicle ownership change keeps history. |
| CRM-04 | P0 | Vehicle service history timeline: all estimates, job cards, invoices, parts replaced, odometer at each visit, next-service due (date and/or km). |
| CRM-05 | P0 | Fast search by plate, mobile, VIN, customer name (EN/AR), job card no. — results < 300 ms. |
| CRM-06 | P1 | Service reminders by date/km via WhatsApp/SMS/email. |
| CRM-07 | P1 | VIN decode (make/model/year) via a VIN-decoder API; manual override always possible. |
| CRM-08 | P2 | Plate lookup integration if a licensed data source becomes available (no public UAE API identified — do not promise). |

### 4.3 QUO — Quotations / estimates (RFP §2)

| ID | Pri | Requirement |
|---|---|---|
| QUO-01 | P0 | Create quotation for customer + vehicle with lines of type: Labour (hours × rate or fixed), Part (from inventory or non-stock), Consumable, Sublet (outside work), Fee, Discount. |
| QUO-02 | P0 | Each line: description EN/AR, qty, unit price, discount, VAT code (standard 5%, zero, exempt, out-of-scope), line total; document totals: subtotal, discount, taxable amount, VAT, grand total in AED. |
| QUO-03 | P0 | Header: customer details, vehicle details, complaint/customer concern, validity date, terms & conditions (template per tenant, EN/AR), advisor, branch. |
| QUO-04 | P0 | Statuses: Draft → Submitted for internal approval (if rules apply) → Sent → Customer Approved / Rejected / Expired. |
| QUO-05 | P0 | Revisions: editing a Sent quotation creates revision R1, R2… keeping all previous versions read-only and viewable. |
| QUO-06 | P0 | Print/PDF in EN, AR or bilingual; send by email; share link. |
| QUO-07 | P0 | **Convert approved quotation to job card in one click** — all lines, customer, vehicle, concern copied; no re-entry; link stored both ways. Partial approval: customer may approve selected lines only; only approved lines flow. |
| QUO-08 | P0 | Canned jobs/packages (e.g. "10,000 km service — sedan") insertable as a group of lines. |
| QUO-09 | P1 | Customer online approval page (no login, signed token link) with per-line approve/decline, name + timestamp captured. |
| QUO-10 | P1 | Insurance estimate flow: insurer, claim no., excess amount; split billing insurer vs customer. *[Confirm with client how many insurance jobs]* |

**AC (QUO):**
- Converting quotation Q-1042 R2 with 6 lines of which 4 approved creates job card J-… containing exactly those 4 lines with identical prices and VAT codes, and Q-1042 shows "Converted → J-…".
- A quotation cannot be converted twice unless the first job card is cancelled.
- Revision R1 remains printable exactly as originally sent.

### 4.4 JOB — Job cards / work orders

| ID | Pri | Requirement |
|---|---|---|
| JOB-01 | P0 | Job card created from approved quotation, or directly (walk-in), with check-in data: odometer, fuel level, customer concern, pre-existing damage notes, photos (up to 20), promised delivery time. |
| JOB-02 | P0 | Assign technician(s) per line; job statuses: Open → In Progress → Waiting Parts → Waiting Approval → Quality Check → Ready → Delivered → Invoiced / Closed. |
| JOB-03 | P0 | Parts issue from stock against the job card (reduces inventory, posts to WIP at cost); parts return to stock. |
| JOB-04 | P0 | Additional work found: create supplementary estimate from job card; once approved, lines are added to the same job card. |
| JOB-05 | P0 | Technician time: clock-on/clock-off per job line (web/tablet); actual vs billed hours. |
| JOB-06 | P0 | Job card print (workshop copy without prices; customer copy with prices). |
| JOB-07 | P0 | Gate pass / delivery note on vehicle release; release blocked if invoice unpaid for cash customers unless Manager overrides (configurable). |
| JOB-08 | P1 | Technician mobile app (Android/iOS) with offline mode: my jobs, start/stop timer, photos/videos, inspection checklist, parts request to store. |
| JOB-09 | P1 | Digital vehicle inspection (DVI) templates with traffic-light results and photos shareable to customer. |
| JOB-10 | P2 | Bay/workshop board (Kanban by status and bay), capacity view. |

**AC (JOB):** A part issued to a job card and later invoiced appears once in COGS and once in revenue; a part issued but never invoiced shows in the "Unbilled parts on open jobs" report.

### 4.5 SAL — Sales invoicing, receipts, credit notes (RFP §1, §3)

| ID | Pri | Requirement |
|---|---|---|
| SAL-01 | P0 | Generate tax invoice from a job card (all approved, issued and completed lines transfer automatically) or from an approved estimate (e.g. parts-only counter sale); direct counter invoice also allowed. |
| SAL-02 | P0 | Link chain stored and navigable: Quotation (rev) → Job card → Invoice(s) → Receipt(s) → Credit note(s). Each document shows its parents/children. |
| SAL-03 | P0 | Prevent duplicate invoicing: a job-card line can be invoiced only once (unless credited). |
| SAL-04 | P0 | **UAE tax invoice content support** — the template provides fields for (VAT Executive Regulation Art. 59): the words "Tax Invoice" (and Arabic "فاتورة ضريبية"), supplier name, address, TRN; recipient name, address, TRN where registered; sequential unique number; issue date; date of supply if different; description; per line qty, unit price, VAT rate, VAT amount in AED; discounts; gross total; total VAT in AED; exchange rate if foreign currency; reverse-charge statement where applicable. Tenant/accountant confirms the template before first use (HIL acknowledgement). |
| SAL-05 | P0 | **Simplified tax invoice** allowed (configurable) where the recipient is not VAT-registered, or is registered and consideration ≤ AED 10,000 (and not reverse charge). |
| SAL-06 | P0 | Gapless, per-branch-per-year invoice numbering, never reused; voided invoices remain in sequence with status Void. |
| SAL-07 | P0 | Credit notes (tax credit note) and debit notes referencing the original invoice, with reason; partial or full. |
| SAL-08 | P0 | Receipts: cash, card, bank transfer, cheque (with PDC date), multiple invoices per receipt, advance receipts (deposits) with VAT on advance where applicable. |
| SAL-09 | P0 | Customer statement and AR ageing (0–30, 31–60, 61–90, 90+). |
| SAL-10 | P0 | Invoice PDF EN/AR/bilingual with QR code (link to verification/history page). Email and WhatsApp share. |
| SAL-11 | P1 | **UAE e-invoicing**: for B2B/B2G invoices, credit notes, generate PINT AE-formatted structured data (validated against the published schematron) as a **draft e-invoice batch**; an authorised user reviews and approves (HIL-05) before the user-initiated transmission via the integrated MoF-accredited ASP; store approver, ASP message ID, status, and the returned tax data; block editing after transmission. B2C (natural persons not in business) excluded per current guidelines but the data model must still capture all fields. |
| SAL-12 | P1 | Receive supplier e-invoices from the ASP into the purchase bill inbox. |
| SAL-13 | P2 | KSA: ZATCA Phase 2 — UBL 2.1 XML, cryptographic stamp, CSID onboarding, clearance (B2B) and reporting within 24h (B2C), TLV QR. |

**AC (SAL):**
- An invoice for a VAT-registered business customer with total AED 12,500 cannot be issued as a simplified invoice.
- An e-invoice can only be transmitted after an authorised user approves it; auto-send on invoice creation is available only if the tenant admin explicitly enables a per-tenant 'approved template auto-submit' policy with a signed acknowledgement, and every send is logged.
- Printing invoice INV-DXB-2026-00045 in Arabic shows all Art. 59 fields in Arabic with correct RTL layout and numerals per tenant setting; bilingual print shows both.
- After e-invoice transmission status = Accepted, the invoice is read-only; correction only by credit note.

### 4.6 INV — Inventory & low-stock alerts (RFP §6)

| ID | Pri | Requirement |
|---|---|---|
| INV-01 | P0 | Item master: part no., OEM no., alternates/cross-refs, description EN/AR, brand, category, unit, barcode, VAT code, sales price(s), cost (weighted average), bin location, min level, reorder qty, max level, compatible makes/models (optional). |
| INV-02 | P0 | Stock movements: GRN, issue to job, return from job, counter sale, adjustment (with reason + approval), transfer between warehouses; all post to GL. |
| INV-03 | P0 | Valuation: weighted average cost (default) per warehouse. |
| INV-04 | P0 | **Low-stock alert**: when on-hand + on-order − reserved ≤ min level, create alert in-app (bell + dashboard) and daily email/WhatsApp digest to Purchaser role; one-click "create purchase request" from alert(s). |
| INV-05 | P0 | Stock reports: on hand, valuation, movement ledger, slow/non-moving, below-minimum list. |
| INV-06 | P1 | Physical stock count with mobile scanning; variance posting with approval. |
| INV-07 | P1 | Reservation of parts for a job card; special-order parts linked to a job. |

**AC (INV):** With min = 4, on-hand = 5, an issue of 2 triggers exactly one alert within 1 minute; no duplicate alert until stock goes above min and falls again.

### 4.7 PUR — Purchase control (RFP §5)

| ID | Pri | Requirement |
|---|---|---|
| PUR-01 | P0 | Purchase Request (PR) by any permitted user (from job card, low-stock alert, or manual) → approval → converted to PO (one PR to many POs, many PRs to one PO). |
| PUR-02 | P0 | Purchase Order with supplier, lines, expected date, terms; approval workflow per ADM-07; statuses Draft → Pending Approval → Approved → Sent → Partially Received → Received → Closed / Cancelled. |
| PUR-03 | P0 | Goods Receipt Note (GRN) against PO (partial receipts), updates stock at PO price pending bill. |
| PUR-04 | P0 | Supplier bill (purchase invoice) against GRN/PO; input VAT captured with supplier TRN; price variance handling. |
| PUR-05 | P0 | Supplier master: name EN/AR, TRN, contacts, payment terms, bank details; purchase history; AP ageing; supplier statement. |
| PUR-06 | P0 | Reports: pending POs, overdue deliveries, completed POs, purchases by supplier/item/period. |
| PUR-07 | P0 | Supplier payments (bank, cash, cheque/PDC), allocation to bills, advances. |
| PUR-08 | P1 | 3-way match warnings (PO vs GRN vs bill qty/price beyond tolerance). |
| PUR-09 | P1 | Import purchases: customs reference, reverse-charge VAT on imports (VAT 201 import boxes). |

### 4.8 GL — Accounting core (RFP §1)

| ID | Pri | Requirement |
|---|---|---|
| GL-01 | P0 | Chart of accounts template for UAE workshops (assets, liabilities, equity, income, COGS, expenses), editable, 4–5 levels, account types driving financial statements. |
| GL-02 | P0 | Double-entry journal: every business document posts a balanced journal automatically via configurable posting rules; manual journals with approval. |
| GL-03 | P0 | Journals are immutable after posting; corrections by reversal. Period close/lock by month requires an `APPROVED_FINAL` period-close package (HIL); role-gated reopen with reason and audit log. |
| GL-04 | P0 | Dimensions: branch, cost centre, (optional) department/vehicle/job. |
| GL-05 | P0 | Receipt and payment vouchers, contra entries, petty cash with expense categories. |
| GL-06 | P0 | Accounts receivable and payable sub-ledgers reconciling to control accounts at all times. |
| GL-07 | P0 | Opening balances import (CSV/Excel) for TB, customers, suppliers, stock. |
| GL-08 | P0 | Year-end close: transfer P&L to retained earnings; prior years locked. |
| GL-09 | P1 | Multi-currency (USD, EUR, SAR, INR, etc.) for purchases/receipts with exchange gain/loss. |
| GL-10 | P1 | Fixed assets register with depreciation (workshop equipment, vehicles). |
| GL-11 | P1 | Accruals, prepayments, recurring journals. |

**AC (GL):** Financial statements always render with the HIL draft watermark until their period package is approved. For any date range, Trial Balance debits = credits; AR control = sum of customer balances; AP control = sum of supplier balances; inventory GL = stock valuation report (± rounding < AED 1). Automated test suite runs these invariants nightly per tenant.

### 4.9 BNK — Bank & cash

| ID | Pri | Requirement |
|---|---|---|
| BNK-01 | P0 | Bank accounts (IBAN), cash accounts, card clearing account (POS terminal settlements with fees). |
| BNK-02 | P0 | Bank reconciliation screen: tick transactions, statement balance, unreconciled list; the period reconciliation report is a HIL package signed off by a Reviewer. |
| BNK-03 | P1 | Import bank statements (CSV/Excel/MT940/CAMT.053); auto-match produces *suggested* matches that a user must accept. |
| BNK-04 | P1 | PDC (post-dated cheque) register receivable/payable with maturity alerts. |

### 4.10 REP — Financial and operational reports (RFP §1, §10)

| ID | Pri | Requirement |
|---|---|---|
| REP-01 | P0 | Trial Balance (period, comparative, by branch). |
| REP-02 | P0 | Profit & Loss (monthly columns, comparative, by branch/cost centre). |
| REP-03 | P0 | Balance Sheet (as at date, comparative). |
| REP-04 | P0 | General Ledger / account statement with drill-down to source document. |
| REP-05 | P0 | AR and AP ageing, customer/supplier statements. |
| REP-06 | P1 | Cash Flow Statement (indirect method, from mapped account categories). |
| REP-07 | P0 | Operational: daily sales, job cards by status, technician productivity (billed vs actual hours), parts vs labour mix, gross margin per job, unbilled WIP, revenue per advisor. |
| REP-08 | P0 | Every report: view, print (PDF A4 EN/AR), export Excel and CSV; role-gated per ADM-04; financial reports carry the HIL disclaimer banner/watermark and an Explanation appendix; final (unwatermarked) versions only from an approved package. |
| REP-09 | P1 | Scheduled report emails (e.g. daily flash to owner). |

### 4.11 TAX — VAT and Corporate Tax (RFP §10)

| ID | Pri | Requirement |
|---|---|---|
| TAX-01 | P0 | VAT codes: Standard 5%, Zero-rated, Exempt, Out of scope, Reverse charge (imports/services), each mapped to VAT 201 boxes. |
| TAX-02 | P0 | Emirate of supply captured on each sales invoice (defaults from branch) for VAT 201 Box 1 split by emirate. |
| TAX-03 | P0 | **VAT 201 draft return report** (HIL package; the user files on EmaraTax themselves) for a tax period (monthly/quarterly per tenant): output VAT by emirate, zero-rated, exempt, imports/reverse charge, adjustments, recoverable input tax, net payable — each figure drillable to transactions; draft export to Excel; final export only after Reviewer sign-off. The system does not file returns. |
| TAX-04 | P0 | VAT audit report: list of all sales/purchase tax documents in period with TRNs. |
| TAX-05 | P1 | FTA Audit File (FAF) export in the FTA's prescribed format (needed for listing on the FTA Tax Accounting Software register). |
| TAX-06 | P1 | Corporate Tax pack: accounting profit → adjustments (non-deductible entertainment 50%, fines/penalties, etc. as configurable adjustment lines) → taxable income → tax at 0% up to AED 375,000 and 9% above; Small Business Relief flag (revenue ≤ AED 3m in current and all prior periods; available for tax periods ending on or before 31 Dec 2029) with revenue test tracking. Output = a draft computation pack (HIL package) to *assist* the client's tax agent in preparing the CT return; adjustments are suggestions with sources; never filed by the system. |
| TAX-07 | P0 | Tax- and payroll-rule versioning: rates, thresholds, box mappings, gratuity/OT/leave parameters stored as rule sets with ID, version, effective-from/to dates, official source URL and legal reference, change log and author. The vendor will **use reasonable efforts** to publish rule updates after official changes (RFP: "updated whenever there are changes" — rephrased: no guarantee of timeliness or completeness). Each update issues a Rule Change Notice the tenant must confirm (HIL-13); tenants may override parameters with their adviser's interpretation (logged). |
| TAX-08 | P0 | TRN validation (format) for customers and suppliers; warn if a supplier bill with input VAT has no TRN. |
| TAX-09 | P0 | Record retention: all tax records retained ≥ 5 years after the tax period (configurable longer); no hard delete. |
| TAX-10 | P2 | GCC packs: KSA (15% VAT, ZATCA), Bahrain (10% VAT), Oman (5% VAT, Fawtara e-invoicing from 2027); India GST (CGST/SGST/IGST, GSTR-1/3B, e-invoice via IRP for AATO > ₹5 crore). |

### 4.12 PAY — Payroll and overtime (RFP §8)

| ID | Pri | Requirement |
|---|---|---|
| PAY-01 | P1 | Employee master: name EN/AR, nationality, Emirates ID, labour card / MOHRE person code, passport, visa expiry (alerts), join date, contract type (full-time/part-time/temporary), designation, branch, bank/exchange routing code & IBAN/card, salary components. |
| PAY-02 | P1 | Salary components: basic, housing, transport, other allowances (fixed), variable (commission, incentives), deductions (advances, loans, fines with reason, unpaid leave). Clearly separate **basic** (drives gratuity, overtime) from allowances. |
| PAY-03 | P1 | Attendance import (CSV/biometric device export) or manual timesheets; job-card clock hours available as input. |
| PAY-04 | P1 | Overtime per UAE Labour Law (Federal Decree-Law 33/2021 Art. 19): normal OT = hourly basic-equivalent wage × at least 125%; OT between 10 pm and 4 am × at least 150% (not for shift workers); rest-day/public-holiday work per law (substitute day or +50%). Rates configurable upwards. Warn when OT > 2 hours/day or total hours > 144 in 3 weeks. *[Confirm client's OT policy and whether basic or gross is used for OT hourly rate]* |
| PAY-05 | P1 | Monthly payroll run as a HIL package: draft (system-generated) → review by Reviewer → approve by Approver → post (journal to salary expense, OT expense, payables) → pay. Payslips EN/AR PDF. |
| PAY-06 | P1 | **WPS SIF file** generation (download/transmission only from an `APPROVED_FINAL` payroll package; file header comment and accompanying PDF carry the disclaimer) (EDR per employee, EVP where variable pay, SCR summary) per the employer's bank/agent format; validation of routing codes, IBAN, days, amounts before export. |
| PAY-07 | P1 | Reports: payroll register, salary statement per employee, bank transfer list, OT report, deductions report, month-on-month variance. |
| PAY-08 | P1 | Final settlement (HIL package with Explanation Report, signed off before payment): last salary, leave encashment, gratuity, deductions; settlement letter; to be paid within 14 days of termination (alert). |
| PAY-09 | P2 | KSA: GOSI contributions, Mudad WPS. India: PF/ESI/PT/TDS. |

### 4.13 PRV — Gratuity, leave salary, air ticket and other provisions (RFP §9)

| ID | Pri | Requirement |
|---|---|---|
| PRV-01 | P1 | **End-of-service gratuity (foreign full-time workers, Art. 51)**: eligible after ≥ 1 year continuous service; 21 days' basic wage per year for the first 5 years, 30 days' basic wage per year beyond 5; pro-rata for part years after the first year; unpaid absence days excluded from service; based on **last basic wage**; total capped at 2 years' wage. Daily wage method configurable (basic ÷ 30 default; option basic × 12 ÷ 365, as some free zones e.g. DMCC illustrate) — *[Confirm with client's auditor]*. |
| PRV-02 | P1 | UAE nationals: no gratuity accrual by default (pension via GPSSA/emirate scheme); flag for pension contributions handled separately (P2). |
| PRV-03 | P1 | Part-time workers: gratuity pro-rated by contracted hours (Implementing Regulation). |
| PRV-04 | P1 | Monthly **gratuity provision** (HIL package; journal posts as final only after approval): liability recalculated per employee at month end; journal Dr gratuity expense / Cr gratuity provision for the movement. Report: opening, charge, payments, closing per employee. |
| PRV-05 | P1 | **Leave**: annual leave accrual (30 calendar days/year after 1 year; 2 days/month between 6 months and 1 year per Art. 29), leave types (annual, sick, unpaid, maternity, parental, compassionate, hajj, study per law), leave balance per employee, carry-forward rules per policy. |
| PRV-06 | P1 | **Leave salary provision**: accrued unused leave days × daily rate (basic, or basic + allowances — configurable per company policy) posted monthly. |
| PRV-07 | P1 | **Air ticket provision** (contractual, not statutory): per-employee eligibility, frequency (e.g. every 1 or 2 years), destination sector, estimated fare; monthly accrual; utilisation entries. |
| PRV-08 | P1 | Other provisions configurable (e.g. bonus provision, visa renewal cost provision). |
| PRV-09 | P1 | Provision reports for accounting and audit (RFP): by employee, branch, period; reconcile to GL; each line drillable to its calculation trace (HIL-08). |
| PRV-10 | P2 | Optional support for the voluntary alternative end-of-service savings scheme (Art. 51(8) / cabinet-approved schemes) — contribution tracking instead of accrual. |

**AC (PRV-01):** (Figures are system suggestions shown with formula and Art. 51 reference.) Employee with last basic AED 10,000/month, 7 years continuous service, no unpaid leave, basic ÷ 30 method → gratuity = 333.33 × 21 × 5 + 333.33 × 30 × 2 = AED 55,000 (± AED 1 rounding). Employee with 11 months service → 0. Employee with 30 years → capped at 24 × AED 10,000 = AED 240,000.

### 4.14 STK — Vehicle service-history sticker printing (RFP §4)

| ID | Pri | Requirement |
|---|---|---|
| STK-01 | P0 | Print a sticker for a vehicle after job delivery: workshop name/logo/phone, plate, make/model, odometer at service, service date, job card/invoice ref, services done (short), next service due date and km, oil grade (optional), QR code. |
| STK-02 | P0 | Templates per tenant (drag-and-drop or JSON layout) with sizes: 50×50 mm, 60×40 mm, 2"×2" windshield; EN/AR text. |
| STK-03 | P0 | Printing to (a) thermal label printers (Zebra ZPL / TSC TSPL) via local print agent or browser raw printing, and (b) any printer via PDF at exact label size. |
| STK-04 | P0 | Reprint with history log; batch print. |
| STK-05 | P1 | QR → public, tokenised vehicle service-history page (only service summary, no prices unless owner allows) — doubles as marketing ("book next service" via WhatsApp). |

### 4.15 NOT — Notifications and customer communication

| ID | Pri | Requirement |
|---|---|---|
| NOT-01 | P0 | Email: quotation, invoice, statement, payslip with PDF attachment; branded templates EN/AR. |
| NOT-02 | P1 | WhatsApp Business Platform (Cloud API): pre-approved utility templates — estimate ready (with approval link), vehicle ready, invoice + pay link, service reminder; opt-in captured; per-tenant WhatsApp number or shared. Cost passed through (utility ≈ AED 0.0576/msg to UAE numbers from 1 Oct 2026). |
| NOT-03 | P1 | SMS fallback via a UAE-registered sender ID provider. |
| NOT-04 | P0 | In-app notifications: approvals pending, low stock, overdue POs, PDCs due, visa expiry. |

### 4.16 POR — Customer portal (P1)
Tokenised links (no password) to: view/approve estimates, track job status, download invoices, pay online (payment gateway: e.g. Network International, Telr, Stripe UAE — select later), view vehicle history, book next service. Fleet customers: login with list of vehicles and statements.

### 4.17 SUP — Support, customisation and commercial transparency (RFP §11–13)

| ID | Pri | Requirement |
|---|---|---|
| SUP-01 | P0 | In-app "Get help" creating a ticket with screenshot, user, page, tenant; WhatsApp support line. |
| SUP-02 | P0 | SLA tracking of **response targets, not resolution guarantees**. The RFP's "resolution within 10 minutes" is not accepted as a commitment. Proposed targets (business hours, reasonable efforts): Severity 1 (system down / cannot invoice) — initial response target ≤ 15 min, status updates every 2 h, workaround *aimed for* where possible; Severity 2 — response ≤ 2 business hours; Severity 3 — response ≤ 1 business day. Missing a target gives service credits only (capped), never damages. Support does not include tax, accounting or legal advice. |
| SUP-03 | P0 | Change-request register: each customisation request with scope, estimate (hours/cost), timeline, approval by client management before work (RFP §11). |
| SUP-04 | P0 | Public "Limitations & not included" list (must state: no professional advice, no automatic filing, outputs require verification, known limitations of each calculation) per plan and a price sheet (initial, implementation, renewal, extra users, extra modules, customisation day rate) — RFP §12. |
| SUP-05 | P0 | Backup & recovery: daily automated backups, point-in-time recovery 7–35 days, tenant-level export (Excel + PDF archive) on demand. |
| SUP-06 | P0 | Release notes in-app; training videos EN/AR/Malayalam/Hindi/Urdu (short). |

### 4.18 AI (P2)
- Draft estimate from technician voice note / complaint text ("brake noise front, 2018 Patrol") into canned jobs.
- Anomaly flags: invoice discount outliers, parts issued but not billed, technician hours vs billed.
- Natural-language report questions ("gross margin by advisor last month").
- Arabic ↔ English line-description translation for bilingual invoices (human-confirmable).

## 5. Key end-to-end flows

1. **Walk-in to payment:** Search plate → (new) customer + vehicle → quotation → internal approval if discount > threshold → send (print/WhatsApp) → customer approves lines → convert to job card → assign technicians → issue parts → supplementary estimate if needed → QC → ready (notify) → invoice from job card → receipt → gate pass → print sticker → journal entries posted automatically.
2. **Low stock to supplier bill:** Issue → below min → alert → purchase request → approval → PO → approval → send → GRN → supplier bill → payment.
3. **Month end (human-in-the-loop):** Bank rec draft → Reviewer sign-off → payroll run draft → Reviewer + Approver sign-off → user downloads/transmits WPS SIF → provision drafts (gratuity/leave/air ticket) → sign-off → post → depreciation draft → TB/P&L/BS draft with Explanation Report → Reviewer sign-off → period lock → VAT 201 draft (quarter end) → tax agent sign-off → the client files on EmaraTax itself.
4. **E-invoice:** invoice issued → PINT AE draft built and validated → authorised user approves batch (acknowledgement) → user-initiated transmission to ASP → status stored → rejections returned to an exceptions queue for human correction via credit note.

## 6. Data model outline (core entities)

- **Tenant**(id, legal_name_en/ar, trn, ct_trn, licence_no, base_currency, fiscal_year_start, vat_period, settings JSON)
- **Branch**(id, tenant_id, name_en/ar, emirate, address, number_series)
- **User**, **Role**, **Permission**, **RoleAssignment**(user, role, branch scope), **ApprovalRule**, **ApprovalRequest**, **AuditLog**
- **Customer**(type, names, trn, contacts, terms, credit_limit) — **Vehicle**(plate_emirate, plate_code, plate_no, vin, make, model, year, …) — **VehicleOwnership**(vehicle, customer, from, to) — **OdometerReading**
- **Item**(part_no, names, uom, vat_code, prices, min/max/reorder) — **Warehouse** — **StockMovement**(item, wh, qty, unit_cost, source_doc) — **StockBalance** (materialised)
- **Quotation**(no, revision, status, customer, vehicle, validity) — **QuotationLine**(type, item?, desc_en/ar, qty, price, disc, vat_code, approved_flag)
- **JobCard**(no, status, quotation_id?, vehicle, odometer, fuel, promised_at) — **JobLine**(source_quote_line_id, technician_ids, billed_hours) — **TimeLog** — **JobPhoto** — **PartIssue**
- **SalesInvoice**(no, type standard/simplified, status, emirate_of_supply, einvoice_status, asp_ref) — **SalesInvoiceLine**(job_line_id?, …) — **CreditNote** — **Receipt** — **ReceiptAllocation**
- **Supplier** — **PurchaseRequest** — **PurchaseOrder** — **GoodsReceipt** — **SupplierBill** — **Payment** — **PaymentAllocation**
- **Account**(code, name_en/ar, type, parent) — **JournalEntry**(date, period, source_type, source_id, status, reversal_of) — **JournalLine**(account, debit, credit, currency, fx_rate, branch, cost_centre, tax_code) — **Period**(status open/locked)
- **TaxCode**(code, rate, vat201_box, valid_from/to) — **TaxReturn**(period, figures JSON, status)
- **BankAccount** — **BankStatementLine** — **Reconciliation**
- **Employee** — **SalaryStructure** — **Attendance**/**Timesheet** — **PayrollRun** — **PayrollLine** — **LeaveType** — **LeaveLedger** — **ProvisionLedger**(employee, type gratuity/leave/air_ticket, period, opening, charge, utilised, closing)
- **VerificationPackage**(id, tenant, output_type, period, version, state, snapshot_uri, input_hash, rule_set_versions[], generator_version, preparer_id, stale_flag) — **SignOff**(package_id, version, stage verified/approved/submitted, user_id, name, role, qualification, ack_text_id, acknowledged, ts, ip, notes) — **ReviewComment** — **ManualAdjustment**(package_id, figure_ref, system_value, adjusted_value, reason, user)
- **CalcTrace**(id, package_id?, figure_ref, formula_text, formula_expr, inputs JSON with source refs, rule_set_id, rule_version, legal_ref, rounding, result)
- **RuleSet**(id, domain vat/ct/payroll/gratuity, jurisdiction, version, effective_from/to, params JSON, source_url, legal_ref, changelog) — **RuleChangeNotice** — **TenantRuleConfirmation**(tenant, rule_set_version, confirmed_by, ts)
- **DisclaimerText**(id, version, lang, text) — **TermsAcceptance**(user, doc ToS/EULA/DPA, version, ts)
- **AuditEvent**(seq, tenant, actor, action, entity, before, after, ts, prev_hash, hash) — append-only
- **StickerTemplate** — **StickerPrintLog**
- **Notification**, **MessageTemplate**, **Ticket**, **ChangeRequest**

Rules: every tenant-owned table carries `tenant_id` (Postgres Row-Level Security); money as `numeric(18,4)` stored, rounded to 2 dp for documents (AED fils); all timestamps UTC in DB, displayed Asia/Dubai.

## 7. Compliance-support requirements (summary — see report for sources)

The product *supports and assists* the client's compliance work; it does not ensure or guarantee compliance. Responsibility for filings and compliance stays with the client and its advisers.

| ID | Area | Requirement |
|---|---|---|
| CMP-01 | UAE VAT | 5% standard rate; tax invoice / simplified invoice content per VAT ER Art. 59; credit notes; VAT 201 boxes incl. by-emirate split; 5-year record retention; FTA may demand Arabic translation of records. |
| CMP-02 | FTA software register | Consider listing (vendor self-declaration — legal review first, since a declaration is a representation) on the FTA Tax Accounting Software register (declaration of compliance: FAF export, VAT return file, compliant invoices/credit notes) — Phase 2; strong sales signal. |
| CMP-03 | UAE e-invoicing | PINT AE data via an MoF-accredited ASP (90 listed as of Nov 2026, incl. Zoho, ClearTax, Avalara, AWS). Deadlines: revenue ≥ AED 50m appoint ASP by 30 Oct 2026, live 1 Jan 2027; < AED 50m appoint by 31 Mar 2027, live 1 Jul 2027. Penalty for not implementing: AED 5,000 per month (cap AED 50,000 in 12 months) — Cabinet Decision 173/2026. B2C currently excluded. |
| CMP-04 | UAE Corporate Tax | 0% up to AED 375,000, 9% above; Small Business Relief ≤ AED 3m revenue for periods ending on or before 31 Dec 2029; system provides CT computation support pack and audit-ready financials. |
| CMP-05 | Labour law | Federal Decree-Law 33/2021: gratuity Art. 51, overtime Art. 19, annual leave Art. 29, final dues within 14 days. |
| CMP-06 | WPS | Salaries via WPS; SIF file (EDR/EVP/SCR) per bank/agent spec. |
| CMP-07 | Data protection | UAE PDPL (Federal Decree-Law 45/2021; Executive Regulations still not issued as of Nov 2026): lawful basis, purpose limitation, security, breach handling, data-subject rights, cross-border transfer only to adequate jurisdictions or with safeguards/consent. Host primary data in UAE (AWS me-central-1 or Azure UAE North). DPA with each tenant. If DIFC/ADGM clients: their own regimes. KSA PDPL & India DPDP (full obligations from 13 May 2027) for later markets. |
| CMP-08 | Language | Arabic and English UI and documents; invoices bilingual on request. |
| CMP-09 | KSA (P2) | ZATCA Phase 2: UBL 2.1 XML, CSID, cryptographic stamp, clearance (B2B) & 24h reporting (B2C), TLV QR. Wave 25 (revenue > SAR 187,500) must integrate by 1 Feb 2027 — any KSA client from 2027 must be Phase 2 integrated from day one. |
| CMP-10 | India (P2) | GST invoices; e-invoice via IRP if AATO > ₹5 crore; 30-day IRN reporting limit for AATO ≥ ₹10 crore. |

## 8. Non-functional requirements

| ID | Category | Requirement |
|---|---|---|
| NFR-01 | Performance | P95 page load < 2 s on 20 Mbps; search < 300 ms; invoice PDF < 3 s; reports for 1 year of a 20-user tenant < 10 s. |
| NFR-02 | Availability | 99.5% monthly (MVP), 99.9% target (year 2); multi-AZ database; documented regional DR. |
| NFR-03 | Resilience | RPO ≤ 15 min (PITR), RTO ≤ 4 h. Encrypted backups replicated to a second facility/provider. (Lesson: AWS me-central-1 lost an AZ after drone strikes in Mar 2026 and could not restore single-AZ resources — never run single-AZ.) |
| NFR-04 | Security | TLS 1.2+, encryption at rest, RLS tenant isolation, OWASP ASVS L2, secrets in KMS/Key Vault, 2FA, least-privilege, annual pen test, dependency scanning. |
| NFR-05 | Auditability | All financial changes and HIL actions logged immutably (append-only table + mandatory hash chain, HIL-09). |
| NFR-06 | Localization | EN/AR full RTL; Arabic font rendering in PDFs; numbers Western Arabic digits by default (option Eastern); dates Gregorian (Hijri optional display); currency AED with fils. |
| NFR-07 | Usability | New advisor creates a quotation in < 2 min after 30 min training; all main flows keyboard-friendly; tablet-friendly job cards. |
| NFR-08 | Offline | Technician app works offline and syncs; web front desk tolerates brief network drops (draft autosave). |
| NFR-09 | Scalability | 500 tenants / 10,000 users on a single regional cluster without re-architecture. |
| NFR-10 | Maintainability | Tax rules as dated config; feature flags per tenant; 80% test coverage on ledger/tax/payroll modules; invariant tests (TB balances) on every release. |
| NFR-11 | Data portability | Tenant can export all data (CSV/Excel + PDF archive) at any time and on exit (anti lock-in promise). |

## 9. Integrations

| Integration | Phase | Notes |
|---|---|---|
| MoF-accredited ASP (e-invoicing, PINT AE) | P1 | Choose one with a REST API and SME pricing; abstract behind `EInvoiceProvider` interface. |
| WhatsApp Business Cloud API | P1 | Direct Meta or via a BSP. |
| Email (SES / Azure Communication Services) | P0 | Transactional. |
| Payment gateway (Network International / Telr / Stripe) | P1 | Pay-links on invoices. |
| Bank statement import (CSV/MT940/CAMT) | P1 | — |
| Thermal label printers (Zebra ZPL, TSC) | P0 | Local print agent (small Electron/Go service) or WebUSB/QZ Tray. |
| Biometric attendance export (ZKTeco CSV) | P1 | Common in UAE workshops. |
| VIN decoder API | P1 | — |
| Parts catalogues (TecDoc / local distributors) | P2 | Licensing cost; evaluate later. |
| Tally / Zoho Books export (for accountants) | P1 | Some outsourced accountants insist on their tool. |
| ZATCA Fatoora | P2 | KSA. |
| India IRP / GSP | P2 | India. |

## 10. MVP scope and phases

| Phase | Timeline (small team / AI agent team, estimate) | Scope |
|---|---|---|
| 0. Discovery | Weeks 0–2 | Workshops with client; sign SOW with fixed MVP scope; collect their CoA, invoice formats, payroll sheet, sticker sample; choose ASP. |
| 1. MVP | Months 1–4 | **HIL + audit**, ADM, CRM, QUO, JOB (web/tablet), SAL (excluding e-invoicing), INV + alerts, PUR, GL core, manual BNK rec, REP (TB/P&L/BS/GL/ageing/operational), TAX VAT 201, STK, email. Data migration. Go-live. |
| 2. Compliance-support & people | Months 5–7 | PAY + WPS SIF, PRV (gratuity, leave, air ticket), cash flow statement, CT pack, FAF, bank import, **e-invoicing ASP integration (human-approved submissions) before 1 Jul 2027**, WhatsApp, customer approval link. |
| 3. SaaS scale | Months 8–12 | Technician mobile app (offline), customer portal + payments, multi-branch consolidation, self-serve onboarding, billing, FTA register listing, 10 tenants. |
| 4. Expansion | Year 2 | KSA (ZATCA Phase 2, Mudad/GOSI), Oman Fawtara, Bahrain; India edition (GST, IRP, Malayalam/Hindi UI); AI features; parts catalogue. |

**MVP exit criteria:** client runs 1 full month of live operations and month-end close in the system; TB reconciles; the VAT 201 draft for the period is reviewed and signed off by the client's accountant (any adjustments logged); all HIL gates pass their tests; zero Severity 1 bugs open > 24 h.

## 11. Tech stack (summary — full detail in tech-stack.md)
TypeScript end-to-end. Web: Next.js (React) + Tailwind (logical properties for RTL) + shadcn/ui + TanStack Table/Query. API: NestJS (modular monolith) on Node.js 22 LTS. DB: PostgreSQL 16 with Row-Level Security; Drizzle ORM; Redis + BullMQ for jobs. PDFs: HTML → PDF with headless Chromium (Playwright) for correct Arabic shaping. Labels: ZPL generator + local print agent. Mobile: React Native (Expo) with SQLite offline sync. Hosting: Azure UAE North or AWS me-central-1 (multi-AZ), backups to a second region/provider. Auth: self-hosted (better-auth or Keycloak) to keep identity data in-region. Observability: OpenTelemetry + Sentry + Grafana.

## 12. Pricing & packaging (proposal, estimate)

| Plan | Price (AED, excl. VAT) | Includes |
|---|---|---|
| Starter | 299/month (annual) | Ops: CRM, quotes, job cards, VAT invoices, inventory, stickers; 3 users |
| Workshop | 649/month (annual) | + purchase control, full accounting, VAT 201, CT pack, payroll/WPS, provisions; 10 users |
| Group | 1,290/month per legal entity | + multi-branch, advanced approvals, API, priority SLA; 30 users |
| Add-ons | — | Extra user AED 25/month; e-invoicing at ASP cost + small margin; WhatsApp at cost; onboarding & migration AED 2,500–7,500 one-off; customisation AED 250/hour or fixed quotes |

For the RFP client specifically: offer a **licence + implementation** quote (one-off implementation/customisation fee + annual subscription), with all limitations and recurring costs listed per RFP §12. Contract terms per Section 16. Benchmarks: SAFO AutoSuite AED 400/500/1,500 per month; Zoho Books AED 60–660/month; Odoo ~AED 91–224 per user/month plus implementation; Tekmetric/Shopmonkey USD 179–499/month.

## 13. Success metrics
- Time to create quote → invoice (median) < 10 min of user effort per job.
- % job-card lines invoiced (target 100%; unbilled parts report → 0).
- Month-end close time (target ≤ 3 working days).
- VAT 201 prep time (target < 1 hour).
- Support: Severity 1 initial response ≤ 15 min in business hours ≥ 95% (target, not guarantee).
- HIL: 100% of filed/submitted outputs have a recorded sign-off; 0 gate bypasses.
- SaaS: activation (first invoice within 7 days of signup), logo churn < 2%/month, NPS > 40.

## 14. Risks (product)
See the research report for the full risk register. Key: scope (full ERP + payroll is large for a small team), tax/payroll calculation liability (mitigated, not eliminated, by HIL + contracts — Section 16), aggressive SLA in the RFP, ASP dependency and e-invoicing deadline, crowded local market (SAFO, SynTrack, Sianty, Nexa Core, EBR, Vzone, Tally Garage module, Focus AUTO, Odoo partners), regional hosting risk.

## 15. Open questions for the client
1. Number of branches, users, technicians, employees on payroll; expected invoices/month.
2. Annual revenue band (decides e-invoicing deadline: ≥ AED 50m → 1 Jan 2027 already applies!).
3. Share of B2B (fleet, insurance, companies) vs B2C (individuals) customers — drives e-invoicing volume.
4. Insurance repair jobs? Body shop? Need split billing insurer/customer and excess handling?
5. Current systems and data to migrate (Tally? Excel?), cut-over date, opening balances date.
6. Payroll: number of employees, components, OT policy, WPS agent/bank, attendance device.
7. Gratuity daily-rate method used by their auditor (basic ÷ 30 vs ×12 ÷ 365) and leave-salary basis (basic vs gross).
8. Air ticket entitlement rules per contract.
9. Sticker size, printer model (Zebra/TSC/other), and exact fields required.
10. Must-have reports and formats (sample PDFs of current invoice, quotation, job card).
11. Free zone or mainland? Any DIFC/ADGM entity? Any KSA/Oman branches planned?
12. Support: client accepts response-time targets (not 10-minute resolution) and service credits as sole remedy?
16. Who is the client's named Reviewer (CA/accountant/tax agent) and Approver? Is their tax agent FTA-registered?
17. Will the client sign the ToS/EULA, SLA and DPA (Section 16) in place of the RFP's support/update wording?
13. Cloud acceptable, or on-premise demanded? Data residency requirement?
14. Payment terms and budget range; do they accept SaaS subscription vs one-time licence?
15. Who approves customisations (named management approver) and change-request process.

## 16. Legal & contractual protections (vendor liability minimisation)

> **Honest limits.** Disclaimers, HIL sign-off and contract clauses *reduce* the vendor's exposure; they **cannot fully eliminate** it. UAE courts may not enforce exclusions for gross negligence, wilful misconduct/fraud, or where mandatory law (e.g. consumer, data-protection, or Civil Code provisions on liability) applies; and software defects that cause loss can still lead to claims. A **UAE-qualified lawyer must draft/review** the ToS/EULA, SLA, DPA and the client agreement before signing. This section is a requirements checklist, not legal advice.

### 16.1 Operate through a company
- Contract and invoice through a limited-liability entity (e.g. a UAE free-zone FZ-LLC/FZCO or mainland LLC, or a home-country private limited company with a UAE presence later), never as an individual. Keep the vendor's personal assets separate.
- Register for UAE VAT/CT as required for the entity; hold the IP in the company.

### 16.2 Terms of Service / EULA — required clauses
| Clause | Intent (to be drafted by counsel) |
|---|---|
| Nature of service | Software tool for record-keeping and calculation support; outputs are system-generated suggestions. |
| No professional advice | Vendor provides no tax, legal, accounting, payroll or financial advice; vendor is not the client's tax agent. |
| Client responsibilities | Accuracy and completeness of data entered; configuration; confirming rule updates (HIL-13); having outputs reviewed by qualified persons; all filings, submissions, payments, deadlines and compliance with UAE/GCC laws. |
| Human verification | Client agrees to use the HIL review/sign-off before relying on or filing outputs; client bears consequences of bypassing or of approvals it gives. |
| No warranty | Service provided "as is"/"as available" to the extent permitted by law; no warranty that outputs are error-free, complete or compliant, or that rule updates will be timely. |
| Rule updates | Vendor uses reasonable efforts to update rule sets after official changes; no guarantee of timing; client confirms applicability. |
| Limitation of liability | Aggregate cap = fees paid by the client in the 12 months before the claim (or lower, e.g. 6 months for small plans) — to the extent permitted by law. |
| Exclusion of indirect loss | No liability for consequential/indirect loss, lost profits, penalties/fines/interest imposed by authorities, lost data beyond restore from backups, business interruption. |
| Client indemnity | Client indemnifies vendor for claims arising from client data, client filings, client's employees' claims (e.g. gratuity disputes), misuse, or breach of law. |
| Third-party services | ASP, WhatsApp, banks/WPS agents, payment gateways, cloud hosts are third parties; vendor not liable for their failures. |
| Data & backups | Client responsible for checking exports/retaining its own copies; vendor provides backups per SLA. |
| Suspension/termination & data export | Clear exit with data export window (e.g. 30–90 days). |
| Governing law & disputes | Choose with counsel: e.g. **DIFC law + DIFC Courts** or **ADGM** (common-law, English-language) via an opt-in clause, or onshore UAE law + Dubai Courts / arbitration (e.g. DIAC). Note onshore UAE Civil Code may limit enforceability of some exclusions. |
| Acceptance | Click-wrap acceptance stored per user with version (HIL-12) plus signed order form for enterprise clients. |

### 16.3 SLA — required clauses
- Targets are **response times**, not resolution times; reasonable-efforts language; business hours stated (UAE time); scheduled maintenance excluded.
- Uptime target (e.g. 99.5%) with **service credits as the sole and exclusive remedy**, capped (e.g. 10–25% of monthly fee).
- Excludes issues caused by client data, client network/devices, third-party services, force majeure (incl. regional conflict affecting data centres).
- Explicitly replaces the RFP's "10-minute resolution" demand.

### 16.4 Data Processing Agreement (UAE PDPL)
- Vendor = processor, client = controller; processing only on documented instructions; confidentiality; security measures; sub-processor list (cloud, ASP, messaging) with notice of changes; assistance with data-subject requests; breach notification "without undue delay"; data location (UAE region) and conditions for any transfer abroad (backups); deletion/return at end; audit rights (reasonable); liability under DPA subject to the main cap where lawful.

### 16.5 Order form / client agreement (for the RFP client)
- Fixed scope with listed limitations; change-request process with written approval before work (RFP §11); payment milestones; acceptance testing period and deemed acceptance; IP stays with vendor, client gets a licence; replaces RFP wording that implies the vendor guarantees tax correctness or "ensures" compliance.

### 16.6 Insurance & operations
- Obtain **professional indemnity (PI / errors & omissions)** and **cyber liability** insurance sized to the contract values; check if the client asks for a certificate.
- Keep release notes, test evidence for calculations (golden files), rule-set change logs and HIL logs — they are the vendor's evidence of diligence.
- Never let vendor staff sign off client outputs or act as reviewer; never edit client financial data except via logged, client-authorised support actions.

## 17. Agent-team build plan (parallel workstreams)

This section is written so an AI agent team (e.g. a lead agent plus parallel teammates) can split the work. Each workstream owns specific packages/folders in the monorepo (see tech-stack.md §2a), publishes typed interfaces in `packages/contracts`, and must not edit another workstream's internals without a contract change agreed by the lead.

### 17.1 Workstreams

| WS | Name | Owns (folders) | Modules | Key outputs |
|---|---|---|---|---|
| WS1 | Platform: auth, RBAC, tenancy, audit, **HIL** | `apps/api/src/platform/*`, `packages/hil`, `packages/audit`, `packages/authz` | ADM, HIL | Tenant context + RLS, users/roles/policies, approval engine, hash-chained AuditEvent, VerificationPackage state machine, SignOff, disclaimer texts, gate guard |
| WS2 | Ledger & accounting core | `packages/ledger`, `apps/api/src/accounting/*` | GL, BNK, REP (financial) | CoA, posting engine, journals, periods, TB/P&L/BS/CF/GL, bank rec, invariant checker |
| WS3 | Sales: CRM, quotations, job cards, invoicing | `apps/api/src/sales/*`, `apps/api/src/crm/*` | CRM, QUO, JOB, SAL (excl. e-invoice transport), STK data | Customer/vehicle, quote→job→invoice chain, receipts, credit notes, numbering |
| WS4 | Inventory & purchasing | `apps/api/src/inventory/*`, `apps/api/src/purchasing/*` | INV, PUR | Items, stock movements, WAC valuation, low-stock alerts, PR→PO→GRN→bill, payments |
| WS5 | Payroll, HR & provisions | `packages/payroll-engine`, `apps/api/src/payroll/*` | PAY, PRV | Employees, payroll runs, OT, WPS SIF, gratuity/leave/air-ticket provisions, final settlement, CalcTraces |
| WS6 | Tax rules & e-invoicing | `packages/tax-rules`, `packages/calc-trace`, `apps/api/src/tax/*`, `packages/einvoice` | TAX, SAL-11/12 | RuleSet registry + versioning + change notices, VAT 201 draft, CT pack, FAF, PINT AE builder/validator, ASP adapter |
| WS7 | Frontend & RTL UI | `apps/web`, `packages/ui`, `packages/i18n` | all screens, HIL review workspace, banners | EN/AR RTL UI, review/sign-off UI, report viewers, print previews |
| WS8 | Documents, printing, notifications | `packages/docs` (PDF), `apps/print-agent`, `apps/api/src/notify/*` | PDF/Excel renderers, watermarks, STK printing, NOT | Watermarked PDF/Excel, Explanation Report renderer, ZPL labels, email/WhatsApp |
| WS9 | Infra & DevOps | `infra/terraform`, `.github/workflows`, `docker/` | NFR | Environments, CI, backups/DR, observability, secrets |
| WS10 | QA & compliance testing | `tests/e2e`, `tests/golden`, `tests/gates` | cross-cutting | Golden-file tax/payroll tests, HIL gate tests, RTL visual tests, invariant tests, security tests |
| Later | Mobile technician app | `apps/mobile` | JOB-08 | Phase 3 |

### 17.2 Interface contracts (in `packages/contracts`, TypeScript + Zod)

| Contract | Provider | Consumers | Shape (summary) |
|---|---|---|---|
| `TenantContext` | WS1 | all | `{ tenantId, userId, roles, branchScope, locale }`; set per request; DB session var for RLS |
| `can(user, action, resource, field?)` | WS1 | all API modules, WS7 | policy check; field-level masks |
| `AuditLog.record(event)` | WS1 | all | append-only; returns seq/hash |
| `HIL.createPackage({ outputType, period, snapshot, inputHash, ruleVersions, traces[] })` | WS1 | WS2, WS5, WS6, WS8 | returns `packageId`, state `DRAFT_SYSTEM_GENERATED` |
| `HIL.assertApproved(packageId, purpose)` | WS1 | WS2 (period lock), WS5 (WPS, payroll post), WS6 (ASP submit, final VAT export), WS8 (final render) | throws `HilGateError` (HTTP 409) unless `APPROVED_FINAL` and not stale |
| `HIL.markStale(scope)` | WS1 | WS2, WS3, WS4, WS5 | triggered by back-dated changes |
| `Ledger.post(sourceDoc): JournalEntry` / `Ledger.reverse(id, reason)` | WS2 | WS3, WS4, WS5 | balanced lines; rejects locked periods |
| `PostingRule<TDoc>` | WS2 | WS3, WS4, WS5 | pure fn `(doc, mappings) => JournalLine[]` |
| `RuleSet.get(domain, jurisdiction, date, tenantId)` | WS6 | WS5, WS6, WS3 (VAT codes) | returns confirmed version + params + legalRef + sourceUrl |
| `CalcTrace` | WS6 (`packages/calc-trace`) | WS2, WS5, WS6, WS7, WS8 | `{ figureRef, formulaText, expr, inputs[{name,value,sourceRef}], ruleSetId, ruleVersion, legalRef, rounding, result, explanation }` |
| `EInvoiceProvider` | WS6 | WS3 | `buildPintAe(invoice)`, `validate()`, `submit(approvedBatch)`, `status(ref)`; submit requires HIL approval |
| `DocumentRenderer.render(template, data, { lang, watermark, disclaimerId, signOff? })` | WS8 | WS2–WS6 | PDF/Excel; watermark mandatory unless signOff present |
| `Notify.send(templateId, to, vars)` | WS8 | WS3, WS4, WS1 | email/WhatsApp; logged |
| OpenAPI spec | each WS | WS7 | generated from NestJS; typed client in `packages/api-client` |

### 17.3 Build order and dependencies

| Step | Parallel workstreams | Depends on | Exit gate |
|---|---|---|---|
| 0 | WS9 repo, CI, local Docker Postgres/Redis; WS1 contracts skeleton; WS10 test harness | — | CI green on empty modules |
| 1 | **WS1** tenancy/RLS/RBAC/audit/HIL core; **WS2** ledger engine (pure package, no UI); **WS6** RuleSet + CalcTrace packages; **WS7** design system + RTL shell + i18n; **WS8** PDF renderer with watermark | Step 0 | Ledger invariants + HIL gate unit tests pass |
| 2 | **WS3** CRM/quotes/jobs/invoices; **WS4** items/stock/purchasing — both post via `Ledger.post`; WS7 screens for them | Step 1 contracts | Quote→job→invoice→journal E2E; stock valuation = GL |
| 3 | **WS2** reports + bank rec as HIL packages; **WS6** VAT 201 draft + CT pack; **WS7** HIL review workspace; WS8 Explanation Report | Steps 1–2 | VAT golden files pass; reviewer sign-off E2E |
| 4 | **WS5** payroll, OT, provisions, WPS SIF (gated); **WS6** PINT AE + ASP adapter (sandbox, gated); WS8 stickers + WhatsApp | Steps 1–3 | Gratuity/OT golden files; gate tests for WPS + ASP |
| 5 | WS9 production infra, backups, DR drill; WS10 security + full regression; pilot data migration | all | MVP exit criteria (Section 10) |

### 17.4 Definition of Done (every module)
1. Requirements IDs implemented, each linked in PR description; acceptance criteria automated as tests.
2. Unit coverage ≥ 80% (≥ 90% for `packages/ledger`, `packages/payroll-engine`, `packages/tax-rules`, `packages/hil`).
3. API protected by `can()` checks and tenant RLS; cross-tenant access test passes.
4. Every mutation writes an AuditEvent; every financial/tax/payroll output goes through `HIL.createPackage` and is gated by `HIL.assertApproved` for final use.
5. Every computed figure exposes a `CalcTrace`; Explanation Report renders it.
6. Screens work in EN and AR (RTL) with visual snapshot tests; all draft outputs show the disclaimer banner/watermark.
7. No wording in UI, docs, emails or marketing says the product "ensures", "guarantees" or "certifies" compliance or accuracy (lint rule on copy files: banned-phrases list).
8. OpenAPI updated; migration scripts reversible; seed data for demo tenant.
9. Docs: module README with assumptions, rule sources and known limitations.

### 17.5 Test expectations per area
| Area | Tests |
|---|---|
| Ledger | property-based: every posting balances; reversals net to zero; locked periods reject; TB/AR/AP/inventory invariants nightly |
| Tax | golden files: sample transaction sets → expected VAT 201 draft boxes; CT pack thresholds (AED 375,000; SBR ≤ AED 3m); rule-version selection by date |
| Payroll | golden files for OT (125%/150%), gratuity (21/30 days, 1-year threshold, pro-rata, unpaid days, 2-year cap), leave accrual, air-ticket accrual; SIF format fixtures per bank |
| HIL | state-machine tests; every gated endpoint returns 409 without approval; stale detection; acknowledgement required; audit hash-chain tamper detection |
| E-invoicing | PINT AE schematron validation; ASP sandbox contract tests; idempotent retries; no submit without approval |
| Documents | PDF text extraction asserts disclaimer + watermark presence in EN/AR; Arabic shaping snapshots |
| Security | tenant isolation, RBAC matrix, field masking (cost price), OWASP ZAP baseline |
| E2E | Playwright: walk-in→invoice→sticker; month-end close with reviewer sign-off; payroll→WPS with sign-off |

---

# Part 2 — Tech Stack (v2)

Prepared 30 Nov 2026 by the product team. Optimised for: a small team or AI agent team working in TypeScript, multi-tenant SaaS, Arabic RTL, verifiable accounting maths, mandatory human review of every financial output, UAE data residency, and the UAE e-invoicing timeline (1 July 2027 for most SMEs). Companion to PRD.md; combined in PROJECT-CONTEXT.md.

### 1. Guiding principles
1. **One language end-to-end (TypeScript).** Shared types between web, API and mobile; AI coding tools are strongest here.
2. **Modular monolith first**, not microservices. One deployable API with clear module boundaries (crm, sales, inventory, purchase, ledger, tax, payroll). Split only when a module needs independent scaling.
3. **The ledger is sacred.** Double-entry, append-only, invariants tested on every release.
4. **Compliance as configuration.** VAT rates, VAT 201 box mapping, CT thresholds, gratuity formula parameters, OT multipliers stored as dated rule sets.
5. **Data stays in the UAE** for UAE tenants; region-per-market later (KSA in-Kingdom when required).
6. **Human-in-the-loop by construction.** Financial/tax/payroll outputs are *draft packages* with calculation traces; a server-side gate blocks final export, filing packs, ASP and WPS transmission until a named reviewer and approver sign off. The software suggests; people decide.
7. **No compliance claims in code or copy.** UI strings, emails and docs say "supports/assists", never "ensures/guarantees"; enforced by a banned-phrases lint.

### 2. Recommended stack

| Layer | Choice | Why |
|---|---|---|
| Web app | **Next.js 15 (App Router) + React + TypeScript** | Mature, SSR for fast first load, huge ecosystem; the team's primary skill set; strongest AI-tooling support. |
| UI kit | **Tailwind CSS (logical props: `ms-`, `me-`, `ps-`, `start-`, `end-`) + shadcn/ui (Radix)** | Logical properties make RTL work by flipping `dir="rtl"`; Radix handles accessibility and RTL. |
| i18n | **next-intl** (ICU messages), `dir` per locale, Arabic fonts **IBM Plex Sans Arabic** / **Noto Sans Arabic** | Full EN/AR, plural rules, number/date formatting. |
| Data grids | **TanStack Table + TanStack Query** | Fast editable grids for quote/job/invoice lines; caching. |
| Forms & validation | **React Hook Form + Zod** (Zod schemas shared with API) | One source of truth for validation. |
| API | **NestJS on Node.js 22 LTS** (REST + OpenAPI; tRPC optional for internal) | Modules, DI, guards for RBAC, interceptors for audit logs. Fastify adapter for speed. |
| ORM / SQL | **Drizzle ORM** + raw SQL for reports | Typed, close to SQL, good with Postgres RLS and `numeric`. (Prisma is fine too, but Drizzle handles RLS session variables and complex reporting SQL more naturally.) |
| Database | **PostgreSQL 16** (managed: Azure Database for PostgreSQL Flexible Server zone-redundant HA, or Amazon RDS/Aurora Multi-AZ) | ACID, `numeric` money, RLS for tenant isolation, JSONB for config, full-text search incl. Arabic via `pg_trgm`. |
| Multi-tenancy | **Shared DB, shared schema, `tenant_id` on every row + Postgres Row-Level Security**; per-request `SET app.tenant_id` | Cheapest to run, simplest migrations; RLS stops cross-tenant leaks even if app code has a bug. Large tenants can later move to a dedicated DB. |
| Jobs / queues | **Redis + BullMQ** | PDF generation, WhatsApp sends, low-stock scans, e-invoice submission/retries, nightly ledger invariant checks, scheduled reports. |
| PDF documents | **HTML templates (React/Handlebars) → headless Chromium (Playwright) → PDF** | Chromium shapes Arabic correctly (ligatures, RTL, mixed EN/AR) — most PDF libraries (pdfkit, jsPDF) break Arabic. Templates editable per tenant. |
| Stickers / labels | **ZPL (Zebra) / TSPL (TSC) generator** in API + **local print agent** (small Go or Electron tray app, or QZ Tray) + PDF fallback at exact label size | Thermal printers are standard in UAE workshops; raw ZPL is fast and crisp; Arabic on ZPL printed as a rendered bitmap (render text to image server-side) to avoid font issues. QR via `qrcode` lib. |
| Mobile (technicians) | **React Native + Expo**, **expo-sqlite / WatermelonDB** offline store, sync API with per-record version vectors | Shares types/validation with web; offline in workshop bays with poor Wi-Fi. Start as a **PWA** in MVP; native app in Phase 3. |
| Auth | **better-auth** (self-hosted, Postgres-backed) or **Keycloak** | Identity data stays in-region (PDPL); TOTP 2FA; OTP via WhatsApp/SMS. Avoid US-only SaaS auth for residency. |
| Authorization | Own RBAC tables + **CASL** policies (module × action × scope × field) | Field-level cost hiding, report-level permissions. |
| Files | Azure Blob / Amazon S3 in UAE region, private buckets, signed URLs | Job photos, PDFs, attachments. |
| Search | Postgres FTS + `pg_trgm` (plate, VIN, names in AR/EN) | No extra infra until ~1M vehicles. |
| Email | Amazon SES (me-central-1 supported) or Azure Communication Services | Transactional mail. |
| WhatsApp | **Meta WhatsApp Cloud API** direct (or a UAE BSP) | Utility templates ≈ AED 0.0576/message to UAE numbers from 1 Oct 2026. |
| E-invoicing | **Adapter interface `EInvoiceProvider`** → one MoF-accredited ASP API (shortlist: ClearTax, Complyance, Avalara, Zoho, Cygnet, Webtel, Wafeq etc. from the MoF register) | We generate PINT AE-formatted UBL data and validate it; submission happens only after human approval of the batch; the ASP handles Peppol transmission and FTA tax-data reporting. Becoming an ASP ourselves is not realistic (OpenPeppol certification, insurance, UAE entity — MD 168/2026). Same interface later for **ZATCA** (KSA) and **IRP** (India). |
| Payments | Network International / Telr / Stripe (UAE) pay-links | Collect on invoice. |
| Observability | **OpenTelemetry → Grafana Cloud (or self-hosted LGTM)**, **Sentry** for errors, uptime checks | Needed to meet an aggressive SLA. |
| CI/CD | GitHub Actions → container registry → deploy | Tests incl. ledger invariants and tax golden files must pass. |
| Infra as code | **Terraform** | Reproducible environments; DR rebuild in another region. |
| Runtime | **Azure Container Apps** or **AWS ECS Fargate** (containers), no Kubernetes initially | Low ops burden for a small team. |
| Monorepo | **pnpm + Turborepo** — layout in §2a | Shared code; clear ownership per workstream for parallel agents. |
| Testing | Vitest (unit), Playwright (E2E incl. Arabic screenshots), property-based tests (fast-check) for ledger and payroll maths, PDF text-extraction tests for disclaimers | Evidence of diligence on money maths and HIL gates. |
| HIL & audit | `packages/hil` (XState or hand-written state machine), `packages/audit` (append-only table + SHA-256 hash chain, verified nightly), `packages/calc-trace` | Sign-off workflow, tamper-evident trail, explainable numbers. |

### 2a. Monorepo layout and workstream ownership (see PRD §17)

```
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
```

### 3. Hosting & data residency

- **Primary region:** Azure **UAE North** (Dubai, 3 AZs) or AWS **Middle East (UAE) me-central-1** (3 AZs). Both keep data at rest in the UAE.
- **Hard lesson from 2026:** Reuters/DCD reported that objects (drone strikes) hit AWS UAE data centres in March 2026; AWS later said it could not restore resources hosted exclusively in one AZ (mec1-az2) and Bahrain was also affected. Design for it:
  - Zone-redundant/Multi-AZ database and containers, never single-AZ.
  - Encrypted, immutable backups copied daily to a **second provider or second region** (e.g. primary Azure UAE North + backups to AWS me-central-1, or vice versa; or Azure UAE Central for DR where permitted). If backups go outside the UAE, cover it in the customer DPA under PDPL transfer safeguards.
  - Quarterly restore drills; documented RTO ≤ 4 h, RPO ≤ 15 min.
- **KSA tenants (Phase 4):** host in-Kingdom (e.g. a Saudi cloud region) if the customer or sector requires; Saudi PDPL restricts transfers outside the Kingdom.
- **India tenants:** Mumbai/Hyderabad region; DPDP Act full obligations from 13 May 2027.

### 4. Accounting engine design (packages/ledger)

- **Tables:** `accounts`, `journal_entries` (header: tenant, date, period, source_type, source_id, status, reversal_of), `journal_lines` (account, debit, credit, amount_fc, currency, fx_rate, branch, cost_centre, tax_code, party_id).
- **Posting rules:** each document type has a pure function `post(doc) → JournalLine[]`, e.g. Sales invoice: Dr AR (gross) / Cr Labour revenue, Cr Parts revenue / Cr VAT output; COGS: Dr COGS / Cr Inventory (or WIP if issued earlier). Rules are configurable per tenant via account mappings (not code).
- **Invariants (enforced in a DB transaction + nightly check):** Σdebit = Σcredit per entry; no posting into locked period; AR/AP/Inventory control = sub-ledger totals; documents and journals never deleted — void creates a reversing entry.
- **Money:** `numeric(18,4)` in DB, decimal.js (or `big.js`) in TS; never floats. Round per line to 2 dp for documents, VAT per-line vs per-invoice rounding configurable (FTA accepts either if consistent).
- **Numbering:** gapless sequences per (tenant, branch, doc type, fiscal year) using a counter row locked `FOR UPDATE` inside the posting transaction.
- **Periods:** monthly periods with open/soft-close/locked states.
- **Reports:** SQL over journal_lines with materialised monthly balances per account/dimension for speed; drill-down by `source_type/source_id`.
- **Tax engine (packages/tax-rules):** dated rule sets (`valid_from/valid_to`) for VAT codes→VAT 201 boxes, CT thresholds (AED 375,000; SBR ≤ AED 3m to 31 Dec 2029), and country packs (UAE, KSA, BH, OM, IN). Golden-file tests: sample transactions → expected VAT 201.
- **Payroll engine:** pure functions for OT, gratuity (Art. 51), leave salary, air ticket accrual with parameters per tenant; property-based tests (e.g. gratuity never > 24 × last basic).
- **FTA Audit File (FAF)** and **WPS SIF** exporters as separate formatters with fixture tests per bank format.

### 5. E-invoicing integration design

```
SalesInvoice (issued) ─► buildPintAe(invoice) ─► validate (schematron/PINT AE rules) ─► HIL draft batch ─► reviewer/approver sign-off
     │                                              │
     ▼                                              ▼
 lock document                         EInvoiceProvider.submit() [BullMQ job, idempotency key]
                                                    │
                     webhook/poll ◄─────────────────┘
                     status: Submitted → Delivered/Accepted → Reported | Rejected(reason)
```
- **Gate:** `submit()` is only callable with an `APPROVED_FINAL` HIL package id (e-invoice batch); the API checks `HIL.assertApproved` and records the approver and acknowledgement. No background auto-submission unless the tenant admin enables an explicit, acknowledged auto-submit policy for approved invoice templates (logged per send).
- Store raw XML/JSON, ASP message ID, timestamps, and responses (5+ years).
- Rejections surface in an "E-invoice exceptions" queue; fix by credit note + reissue.
- Capture buyer Peppol ID/TRN at customer creation; B2C invoices flagged out-of-scope but full data retained.
- Inbound supplier e-invoices → purchase bill inbox (auto-match to PO/GRN).

### 6. Human-in-the-loop (HIL) architecture

```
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
```

- **Enforcement point:** a NestJS guard/decorator `@RequiresApprovedPackage(purpose)` on every final-export/submit/lock endpoint, plus a DB constraint (submission rows require a FK to an approved, non-stale package version).
- **Rendering:** `DocumentRenderer` refuses to render without a watermark unless passed a sign-off record; footer disclaimer always included (EN/AR texts versioned in `DisclaimerText`).
- **Calc traces:** generators return `{ value, trace }`, never bare numbers; the trace stores formula text, expression, inputs with source references, rule-set id/version, legal reference and rounding. The UI "How was this calculated?" and the Explanation Report read from the same traces.
- **Rule sets:** `packages/tax-rules` holds versioned JSON rule sets with effective dates, source URLs and legal references; a release with new rule sets emits `RuleChangeNotice`s; tenants confirm before new drafts use them; old packages keep their versions.
- **Audit:** append-only `audit_events` table (no UPDATE/DELETE grants for the app role), each row hashing the previous; nightly verifier; export for auditors.
- **Copy lint:** CI step scanning i18n files, templates and docs for banned phrases ("ensures compliance", "guaranteed accurate", "FTA approved calculations", etc.).

### 7. Security checklist
RLS + per-request tenant context; CASL policies on every endpoint; rate limiting; audit log; 2FA for finance roles; KMS/Key Vault secrets; encrypted backups; dependency + container scanning; OWASP ASVS L2; yearly external pen test before selling to larger groups; DPA template; incident-response runbook (PDPL breach notification).

### 8. Build vs. base-on-open-source (honest alternative)
**ERPNext / Frappe** (open source) already has double-entry accounting, UAE VAT, Arabic, HR/payroll and a community UAE localisation. Building the garage layer on Frappe could cut 40–60% of the accounting/payroll effort (estimate), but it means Python/Frappe instead of a TypeScript stack, and less control over UX, HIL gating and multi-tenant SaaS economics. **Recommendation:** build the custom TypeScript stack (above) for a long-term SaaS product; choose Frappe/ERPNext only if the first client needs everything (incl. payroll) live in under 3 months.

### 9. Rough infrastructure cost (estimate, early stage)
Managed Postgres HA (small), 2–3 small containers, Redis, blob storage, monitoring, email: roughly USD 300–600/month for the first ~20 tenants (estimate — check the provider calculator; Mordor Intelligence notes UAE sovereign-cloud hosting can carry ~30% premium over global rates).
