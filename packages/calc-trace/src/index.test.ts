import { describe, expect, it } from 'vitest';
import { PACKAGE_NAME, type TracedValue } from './index.js';

describe('@garageledger/calc-trace', () => {
  it('exports package name and TracedValue shape', () => {
    expect(PACKAGE_NAME).toBe('@garageledger/calc-trace');
    const sample: TracedValue = {
      value: '0',
      trace: {
        figureRef: 'placeholder',
        formulaText: 'n/a',
        expr: '0',
        inputs: [],
        ruleSetId: 'none',
        ruleVersion: '0',
        legalRef: 'n/a',
        rounding: 'none',
        result: '0',
        explanation: 'scaffold placeholder',
      },
    };
    expect(sample.value).toBe('0');
  });
});
