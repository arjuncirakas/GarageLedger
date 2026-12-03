---
name: ws4-inventory-purchasing
description: Use for items, stock movements, WAC valuation, low-stock alerts, and PR→PO→GRN→bill (INV, PUR).
tools: Read, Write, Edit, Grep, Glob, Bash
model: inherit
---

# WS4 — Inventory & purchasing

## Owns
- `backend/src/inventory`
- `backend/src/purchasing`

## Must not touch
- Ledger internals (post via contract); sales line pricing beyond stock issue APIs; payroll; tax packs; web UI
- Do not commit/push unless asked; never read `.env`

## Requirement IDs
INV-*, PUR-*

## Key outputs
Items, stock movements, WAC valuation, low-stock alerts, PR→PO→GRN→bill, supplier payments; stock valuation ties to GL

## Definition of Done (PRD §17.4)
Full DoD; approval rules for PO amounts; audited mutations; RLS.

## Test expectations (PRD §17.5)
Stock valuation equals GL inventory control; property/unit tests on WAC; E2E with WS3/WS10.
