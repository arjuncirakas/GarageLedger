---
name: ws2-ledger
description: Use for general ledger, journals, periods, TB/P&L/BS, bank reconciliation, and ledger invariant checker (GL, BNK, financial REP).
tools: Read, Write, Edit, Grep, Glob, Bash
model: inherit
---

# WS2 — Ledger & accounting core

## Owns
- `packages/ledger`
- `backend/src/accounting`

## Must not touch
- HIL/audit internals (consume via contracts); sales/inventory/payroll posting call sites beyond `Ledger.post` contract; web UI (WS7); tax rule packs (WS6)
- Do not commit/push unless asked; never read `.env`

## Requirement IDs
GL-*, BNK-*, REP-* (financial reports); money as numeric(18,4) / decimal.js; period lock gated by HIL

## Key outputs
CoA, posting engine, journals, periods, TB/P&L/BS/CF/GL, bank rec as HIL packages, invariant checker (Σdebit=Σcredit, locked periods, AR/AP/inventory controls)

## Definition of Done (PRD §17.4)
Full DoD checklist; coverage ≥ 90% for `packages/ledger`; every financial report is a VerificationPackage; period lock requires `HIL.assertApproved()`.

## Test expectations (PRD §17.5)
Property-based: every posting balances; reversals net to zero; locked periods reject; TB/AR/AP/inventory invariants.
