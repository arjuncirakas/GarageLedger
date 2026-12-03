import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';

describe('security baseline (headers + throttle)', () => {
  let app: INestApplication | undefined;

  beforeAll(async () => {
    process.env.THROTTLE_TTL_MS = '60000';
    process.env.THROTTLE_LIMIT = '5';
    const { createApp } = await import('./create-app');
    app = await createApp();
    await app.init();
  }, 60_000);

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it('sets security headers and hides X-Powered-By', async () => {
    const res = await request(app!.getHttpServer()).get('/health').expect(200);

    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBeDefined();
    expect(String(res.headers['content-security-policy'] || '')).toContain(
      "default-src 'self'",
    );
  });

  it('returns 429 when request rate exceeds the throttler limit', async () => {
    const server = app!.getHttpServer();
    let lastStatus = 200;
    for (let i = 0; i < 8; i += 1) {
      const res = await request(server).get('/health');
      lastStatus = res.status;
      if (res.status === 429) break;
    }
    expect(lastStatus).toBe(429);
  });
});
