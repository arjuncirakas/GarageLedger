---
name: ws8-docs-notify
description: Use for PDF/Excel renderers, watermarks, Explanation Report, ZPL/TSPL labels, email and WhatsApp (docs, print-agent, notify).
tools: Read, Write, Edit, Grep, Glob, Bash
model: inherit
---

# WS8 — Documents, printing, notifications

## Owns
- `packages/docs`
- `print-agent`
- `backend/src/notify`

## Must not touch
- Business calculation engines; HIL state machine internals (consume render options + assertApproved for final render); web app layout beyond consuming rendered URLs
- Do not commit/push unless asked; never read `.env`

## Requirement IDs
STK printing, NOT-*, HIL-10 watermark/footer, HIL-08 Explanation Report rendering, DocumentRenderer contract

## Key outputs
Watermarked PDF/Excel, Explanation Report renderer, ZPL/TSPL labels, email/WhatsApp; final render without watermark only with sign-off

## Definition of Done (PRD §17.4)
Full DoD; EN+AR disclaimer texts versioned; no banned wording in templates.

## Test expectations (PRD §17.5)
PDF text extraction asserts disclaimer + watermark in EN/AR; Arabic shaping snapshots.
