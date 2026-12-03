#!/usr/bin/env node
/**
 * Lightweight post-build bundle budget check for the frontend.
 * Budgets live in frontend/bundle-budget.json (also mirrored in Lighthouse CI).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const budgetPath = path.join(root, 'frontend/bundle-budget.json');
const nextDir = path.join(root, 'frontend/.next');

if (!fs.existsSync(nextDir)) {
  console.error('frontend/.next missing — run pnpm --filter @garageledger/frontend build first');
  process.exit(1);
}

const { budgets } = JSON.parse(fs.readFileSync(budgetPath, 'utf8'));

function walk(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

function parseSize(s) {
  const m = String(s).trim().match(/^([\d.]+)\s*(B|KB|MB)$/i);
  if (!m) throw new Error(`bad size: ${s}`);
  const n = Number(m[1]);
  const unit = m[2].toUpperCase();
  if (unit === 'B') return n;
  if (unit === 'KB') return n * 1024;
  return n * 1024 * 1024;
}

function matchGlob(file, pattern) {
  const rel = path.relative(path.join(root, 'frontend'), file).replace(/\\/g, '/');
  const re = new RegExp(
    '^' +
      pattern
        .replace(/[.+^${}()|[\]\\]/g, '\\$&')
        .replace(/\*\*/g, ':::')
        .replace(/\*/g, '[^/]*')
        .replace(/:::/g, '.*') +
      '$',
  );
  return re.test(rel);
}

let failed = false;
for (const budget of budgets) {
  const max = parseSize(budget.maxSize);
  const files = walk(nextDir).filter((f) => matchGlob(f, budget.path));
  const total = files.reduce((sum, f) => sum + fs.statSync(f).size, 0);
  const ok = total <= max;
  console.log(
    `${ok ? 'OK' : 'FAIL'} ${budget.path}: ${(total / 1024).toFixed(1)} KB / ${budget.maxSize} (${files.length} files)`,
  );
  if (!ok) failed = true;
}

if (failed) process.exit(1);
