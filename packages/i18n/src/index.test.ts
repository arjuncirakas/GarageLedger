import { describe, expect, it } from 'vitest';
import { LOCALES, PACKAGE_NAME } from './index.js';

describe('@garageledger/i18n', () => {
  it('exports package name and locales', () => {
    expect(PACKAGE_NAME).toBe('@garageledger/i18n');
    expect(LOCALES).toEqual(['en', 'ar']);
  });
});
