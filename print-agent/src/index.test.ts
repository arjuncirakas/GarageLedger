import { describe, expect, it } from 'vitest';
import { PACKAGE_NAME, describeAgent } from './index.js';

describe('@garageledger/print-agent', () => {
  it('exports scaffold placeholder', () => {
    expect(PACKAGE_NAME).toBe('@garageledger/print-agent');
    expect(describeAgent()).toContain('scaffold');
  });
});
