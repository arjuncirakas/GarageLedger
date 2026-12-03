---
name: ws6-tax-einvoice
description: Use for tax rule-set registry, VAT 201, CT pack, FAF, CalcTrace, PINT AE builder, and ASP adapter (TAX, SAL-11/12).
tools: Read, Write, Edit, Grep, Glob, Bash
model: inherit
---

# WS6 — Tax rules & e-invoicing

## Owns
- `packages/tax-rules`
- `packages/calc-trace`
- `backend/src/tax`
- `packages/einvoice`

## Must not touch
- Sales document lifecycle internals (WS3) beyond invoice payload for PINT AE; HIL internals; payroll maths; web UI
- Do not commit/push unless asked; never read `.env`

## Requirement IDs
TAX-*, SAL-11/12; HIL-13 rule change notices

## Key outputs
RuleSet registry + versioning + change notices, VAT 201 draft, CT pack, FAF, PINT AE builder/validator, ASP adapter; submit only after HIL approval

## Definition of Done (PRD §17.4)
Coverage ≥ 90% for `packages/tax-rules`; wording supports/assists only; ASP submit gated.

## Test expectations (PRD §17.5)
Golden VAT 201 / CT thresholds; rule-version by date; PINT AE schematron; ASP sandbox contracts; no submit without approval.
