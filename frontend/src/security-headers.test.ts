import { describe, expect, it } from 'vitest';
import nextConfig from '../next.config';

describe('frontend security headers config', () => {
  it('declares CSP and baseline headers compatible with next-intl', async () => {
    const headersFn = nextConfig.headers;
    expect(headersFn).toBeTypeOf('function');
    const entries = (await headersFn!()) ?? [];
    const headers = entries[0]?.headers ?? [];
    const map = Object.fromEntries(headers.map((h) => [h.key, h.value]));

    expect(map['Content-Security-Policy']).toContain("default-src 'self'");
    expect(map['Content-Security-Policy']).toContain("frame-ancestors 'none'");
    expect(map['Strict-Transport-Security']).toContain('max-age=');
    expect(map['X-Content-Type-Options']).toBe('nosniff');
    expect(map['Referrer-Policy']).toBe('strict-origin-when-cross-origin');
    expect(map['Permissions-Policy']).toContain('camera=()');
  });
});
