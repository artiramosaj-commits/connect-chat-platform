import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Rate, Trend, Counter } from 'k6/metrics';
import { endpoints, THRESHOLDS, SPAWN_RATE, getBaseUrl, buildUrl } from './config.js';

const errorRate = new Rate('errors');
const requestTrend = new Trend('request_duration');
const successCounter = new Counter('successful_requests');

export const options = {
  thresholds: THRESHOLDS,
  scenarios: {
    spike_test: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '10s', target: 100 },
        { duration: '30s', target: 100 },
        { duration: '10s', target: 0 },
      ],
      gracefulRampDown: '5s',
      tags: { scenario: 'spike' },
    },
    soak_test: {
      executor: 'constant-vus',
      vus: 20,
      duration: '5m',
      startTime: '1m',
      tags: { scenario: 'soak' },
    },
  },
};

const TEST_USER = {
  username: `testuser_${__VU}_${__ITER}`,
  email: `testuser_${__VU}_${__ITER}@example.com`,
  password: 'TestPassword123!',
};

let authToken = '';

const sharedChannelId = '00000000-0000-0000-0000-000000000001';

export function setup() {
  const registerUrl = buildUrl(endpoints.auth.register);
  const registerPayload = JSON.stringify({
    username: `setup_user_${Date.now()}`,
    email: `setup_user_${Date.now()}@example.com`,
    password: 'SetupPass123!',
  });

  const registerRes = http.post(registerUrl, registerPayload, {
    headers: { 'Content-Type': 'application/json' },
    tags: { name: 'setup_register' },
  });

  if (registerRes.status === 201 || registerRes.status === 200) {
    const data = registerRes.json();
    return { token: data.accessToken || data.token };
  }

  const loginUrl = buildUrl(endpoints.auth.login);
  const loginPayload = JSON.stringify({
    email: JSON.parse(registerPayload).email,
    password: 'SetupPass123!',
  });

  const loginRes = http.post(loginUrl, loginPayload, {
    headers: { 'Content-Type': 'application/json' },
    tags: { name: 'setup_login' },
  });

  const data = loginRes.json();
  return { token: data.accessToken || data.token };
}

export default function (data) {
  const baseUrl = getBaseUrl();
  const headers = {
    'Content-Type': 'application/json',
  };

  group('Authentication', function () {
    const loginUrl = buildUrl(endpoints.auth.login);
    const loginPayload = JSON.stringify({
      email: TEST_USER.email,
      password: TEST_USER.password,
    });

    let loginRes = http.post(loginUrl, loginPayload, {
      headers: headers,
      tags: { name: 'auth_login' },
    });

    if (loginRes.status === 401 || loginRes.status === 404) {
      const registerUrl = buildUrl(endpoints.auth.register);
      const registerPayload = JSON.stringify(TEST_USER);

      const registerRes = http.post(registerUrl, registerPayload, {
        headers: headers,
        tags: { name: 'auth_register' },
      });

      check(registerRes, {
        'register succeeded': (r) => r.status === 201 || r.status === 200,
      });

      if (registerRes.status === 201 || registerRes.status === 200) {
        const regData = registerRes.json();
        authToken = regData.accessToken || regData.token;

        loginRes = http.post(loginUrl, loginPayload, {
          headers: headers,
          tags: { name: 'auth_login' },
        });
      }
    }

    if (loginRes.status === 200 || loginRes.status === 201) {
      const loginData = loginRes.json();
      authToken = loginData.accessToken || loginData.token;
    }

    check(loginRes, {
      'login succeeded': (r) => r.status === 200 || r.status === 201,
      'login response time < 500ms': (r) => r.timings.duration < 500,
    });

    errorRate.add(loginRes.status >= 400);
    requestTrend.add(loginRes.timings.duration);
    if (loginRes.status < 400) successCounter.add(1);

    sleep(1);
  });

  group('Authenticated Requests', function () {
    if (!authToken) {
      return;
    }

    const authHeaders = {
      ...headers,
      Authorization: `Bearer ${authToken}`,
    };

    const meUrl = buildUrl(endpoints.auth.me);
    const meRes = http.get(meUrl, {
      headers: authHeaders,
      tags: { name: 'auth_me' },
    });

    check(meRes, {
      'GET /auth/me succeeded': (r) => r.status === 200,
      'GET /auth/me response time < 500ms': (r) => r.timings.duration < 500,
    });

    errorRate.add(meRes.status >= 400);
    requestTrend.add(meRes.timings.duration);
    if (meRes.status < 400) successCounter.add(1);

    sleep(0.5);

    const serversUrl = buildUrl(endpoints.servers.list);
    const serversRes = http.get(serversUrl, {
      headers: authHeaders,
      tags: { name: 'servers_list' },
    });

    check(serversRes, {
      'GET /servers succeeded': (r) => r.status === 200,
      'GET /servers response time < 500ms': (r) => r.timings.duration < 500,
    });

    errorRate.add(serversRes.status >= 400);
    requestTrend.add(serversRes.timings.duration);
    if (serversRes.status < 400) successCounter.add(1);

    sleep(0.5);

    const messagesUrl = buildUrl(endpoints.channels.messages(sharedChannelId));
    const messagesRes = http.get(messagesUrl, {
      headers: authHeaders,
      tags: { name: 'channels_messages' },
    });

    check(messagesRes, {
      'GET /channels/{id}/messages succeeded': (r) => r.status === 200 || r.status === 404,
      'GET /channels/{id}/messages response time < 500ms': (r) => r.timings.duration < 500,
    });

    errorRate.add(messagesRes.status >= 500);
    requestTrend.add(messagesRes.timings.duration);
    if (messagesRes.status < 500) successCounter.add(1);

    sleep(1);
  });
}

export function teardown(data) {
  if (data && data.token) {
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${data.token}`,
    };

    const cleanupUrl = buildUrl(`${API_PREFIX}/admin/cleanup-test-data`);
    http.post(cleanupUrl, JSON.stringify({ preserve: [] }), {
      headers: headers,
      tags: { name: 'teardown' },
    });

    console.log('Teardown complete: test data cleanup requested');
  }
}
