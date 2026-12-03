import { expect, test } from '@playwright/test';

test.describe('security headers', () => {
  test('home page sends strict security headers', async ({ request }) => {
    const res = await request.get('/en');
    expect(res.ok()).toBeTruthy();

    const csp = res.headers()['content-security-policy'] ?? '';
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(res.headers()['x-content-type-options']).toBe('nosniff');
    expect(res.headers()['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(res.headers()['strict-transport-security']).toContain('max-age=');
    expect(res.headers()['permissions-policy']).toContain('camera=()');
    expect(res.headers()['x-frame-options']).toBe('DENY');
  });
});
