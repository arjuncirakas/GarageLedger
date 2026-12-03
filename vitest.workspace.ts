import { defineWorkspace } from 'vitest/config';

export default defineWorkspace([
  'packages/*/vitest.config.ts',
  'frontend/vitest.config.ts',
  'backend/vitest.config.ts',
  'print-agent/vitest.config.ts',
]);
