---
name: ws3-sales
description: Use for CRM, quotations, job cards, sales invoices, receipts, credit notes, and numbering (CRM, QUO, JOB, SAL excl. e-invoice transport).
tools: Read, Write, Edit, Grep, Glob, Bash
model: inherit
---

# WS3 — Sales (CRM, quotes, jobs, invoicing)

## Owns
- `backend/src/sales`
- `backend/src/crm`

## Must not touch
- `packages/einvoice` / ASP submit (WS6); ledger internals (post via `Ledger.post`); inventory valuation internals (WS4); web screens (WS7)
- Do not commit/push unless asked; never read `.env`

## Requirement IDs
CRM-*, QUO-*, JOB-*, SAL-* (excluding SAL-11/12 e-invoice transport), STK data fields as needed

## Key outputs
Customer/vehicle, quote→job→invoice chain, receipts, credit notes, gapless numbering; posts via ledger contract; marks HIL packages stale on back-dated changes

## Definition of Done (PRD §17.4)
Full DoD; mutations audited; tenant RLS; EN/AR for user-facing API messages consumed by UI.

## Test expectations (PRD §17.5)
Quote→job→invoice→journal E2E with WS10; no bare money floats; field masking for cost/margin via authz.
