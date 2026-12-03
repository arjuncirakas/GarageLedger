#!/usr/bin/env node
/**
 * Enforces backend/frontend layout rules for GarageLedger.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = process.cwd();
const errors = [];

function posix(p) {
  return p.split(sep).join('/');
}

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist' || name === '.next' || name === '.git') continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

// 1) apps/ must not exist
if (existsSync(join(ROOT, 'apps'))) {
  errors.push('apps/ folder must not exist (use backend/, frontend/, print-agent/)');
}

// 1b) root tests/ must not exist — tests live under backend/ and frontend/
if (existsSync(join(ROOT, 'tests'))) {
  errors.push('tests/ folder must not exist at repo root (use backend/tests/ and frontend/tests/)');
}

// 2) Non-example .env files only allowed under backend/ and frontend/
const envFiles = walk(ROOT).filter((f) => {
  const base = f.split(sep).pop() || '';
  return base.startsWith('.env') && !base.endsWith('.example');
});

for (const f of envFiles) {
  const rel = posix(relative(ROOT, f));
  const underBackend = rel.startsWith('backend/');
  const underFrontend = rel.startsWith('frontend/');
  if (rel === '.env' || (!underBackend && !underFrontend)) {
    errors.push(`disallowed .env location: ${rel} (only backend/ and frontend/, never root)`);
  }
}

// 3) Non-example .env must not be tracked by git
try {
  const tracked = execSync('git ls-files', {
    cwd: ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: true,
  })
    .split(/\r?\n/)
    .filter(Boolean);
  for (const t of tracked) {
    const base = t.split('/').pop() || '';
    if (base.startsWith('.env') && !base.endsWith('.example')) {
      errors.push(`tracked secret env file: ${t}`);
    }
  }
} catch {
  // not a git repo yet / git missing — skip tracked check
}

function fileImportsForbidden(dir, patterns, label) {
  if (!existsSync(dir)) return;
  const files = walk(dir).filter((f) => /\.(ts|tsx|js|jsx|mjs|cjs)$/.test(f));
  for (const f of files) {
    const text = readFileSync(f, 'utf8');
    for (const re of patterns) {
      if (re.test(text)) {
        errors.push(`${label} forbidden import in ${posix(relative(ROOT, f))} (matched ${re})`);
      }
    }
  }
}

// 4) backend must not import next/react
fileImportsForbidden(
  join(ROOT, 'backend'),
  [
    /from\s+['"]next(\/|$)/,
    /from\s+['"]react(\/|$)/,
    /require\(\s*['"]next(\/|$)/,
    /require\(\s*['"]react(\/|$)/,
  ],
  'backend',
);

// 5) frontend must not import @nestjs
fileImportsForbidden(
  join(ROOT, 'frontend'),
  [/from\s+['"]@nestjs\//, /require\(\s*['"]@nestjs\//],
  'frontend',
);

if (errors.length) {
  console.error('check-layout FAILED:\n');
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log('check-layout: OK');
