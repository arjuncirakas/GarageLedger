/**
 * k6 search latency placeholder — NFR-01 / CRM-05: p95 < 300 ms.
 * Skipped until CRM search endpoints exist. Run later with:
 *   k6 run backend/tests/perf/search.k6.js
 */
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  scenarios: {
    search: {
      executor: 'constant-vus',
      vus: 1,
      duration: '1s',
      // Mark skipped until endpoints exist
      exec: 'skipped',
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<300'],
  },
};

export function skipped() {
  // Placeholder: replace with GET /api/crm/search?q=… when CRM-05 ships.
  sleep(0.1);
}

export default function () {
  const res = http.get(`${__ENV.API_BASE_URL || 'http://localhost:3001'}/health`);
  check(res, { 'status is 200': (r) => r.status === 200 });
}
