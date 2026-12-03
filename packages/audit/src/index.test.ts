import { describe, expect, it } from 'vitest';
import { PACKAGE_NAME } from './index.js';

describe('@garageledger/audit', () => {
  it('exports package name placeholder', () => {
    expect(PACKAGE_NAME).toBe('@garageledger/audit');
  });
});
