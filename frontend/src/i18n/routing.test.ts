import { describe, expect, it } from 'vitest';
import { isRtlLocale, routing } from './routing';

describe('web i18n routing', () => {
  it('supports en and ar with RTL for ar', () => {
    expect(routing.locales).toEqual(['en', 'ar']);
    expect(isRtlLocale('ar')).toBe(true);
    expect(isRtlLocale('en')).toBe(false);
  });
});
