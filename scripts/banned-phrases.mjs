#!/usr/bin/env node
/**
 * Fails CI if banned compliance-claim phrases appear in product copy
 * (i18n, templates, user-facing docs). Spec/meta docs that define the ban
 * are excluded so the rule text itself does not trip the lint.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const ROOT = process.cwd();
const SCAN_ROOTS = ['packages/i18n', 'packages/docs', 'docs', 'frontend'];
const EXTENSIONS = new Set(['.json', '.ts', '.tsx', '.md', '.mdx', '.html', '.hbs', '.txt']);

/** Spec / agent / legal-context files that discuss the ban — not product copy. */
const EXCLUDED_RELATIVE = new Set([
  'docs/PRD.md',
  'docs/tech-stack.md',
  'docs/PROJECT-CONTEXT.md',
  'docs/REPO-LAYOUT.md',
  'CLAUDE.md',
  'README.md',
]);

const BANNED = [
  'ensures compliance',
  'guarantees',
  'guaranteed accurate',
  'certifies compliance',
  'fta approved calculations',
];

function toPosix(p) {
  return p.split(sep).join('/');
}

function isExcluded(relPosix) {
  if (EXCLUDED_RELATIVE.has(relPosix)) return true;
  if (relPosix.startsWith('.claude/')) return true;
  return false;
}

function walk(dir, out = []) {
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return out;
  }
  for (const name of entries) {
    if (name === 'node_modules' || name === 'dist' || name === '.next') continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, out);
    else {
      const ext = name.includes('.') ? `.${name.split('.').pop()}` : '';
      if (EXTENSIONS.has(ext.toLowerCase())) out.push(full);
    }
  }
  return out;
}

const hits = [];
for (const root of SCAN_ROOTS) {
  const abs = join(ROOT, root);
  for (const file of walk(abs)) {
    const rel = toPosix(relative(ROOT, file));
    if (isExcluded(rel)) continue;
    const text = readFileSync(file, 'utf8');
    const lower = text.toLowerCase();
    for (const phrase of BANNED) {
      let idx = 0;
      while ((idx = lower.indexOf(phrase, idx)) !== -1) {
        const line = text.slice(0, idx).split(/\r?\n/).length;
        hits.push({ file: rel, line, phrase });
        idx += phrase.length;
      }
    }
  }
}

if (hits.length > 0) {
  console.error('Banned compliance phrases found (use supports/assists instead):\n');
  for (const h of hits) {
    console.error(`  ${h.file}:${h.line} — "${h.phrase}"`);
  }
  process.exit(1);
}

console.log('banned-phrases: OK (no banned compliance claims found)');
