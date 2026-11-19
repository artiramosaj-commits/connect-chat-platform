const BASE_URL = __ENV.BASE_URL || 'http://localhost:8080';

export const API_PREFIX = '/api/v1';

export const endpoints = {
  auth: {
    register: `${API_PREFIX}/auth/register`,
    login: `${API_PREFIX}/auth/login`,
    me: `${API_PREFIX}/auth/me`,
  },
  servers: {
    list: `${API_PREFIX}/servers`,
  },
  channels: {
    messages: (channelId) => `${API_PREFIX}/channels/${channelId}/messages`,
  },
};

export const THRESHOLDS = {
  http_req_duration: ['p(95)<500'],
  http_req_failed: ['rate<0.01'],
};

export const SPAWN_RATE = '10s';

export function getBaseUrl() {
  return BASE_URL;
}

export function buildUrl(path) {
  return `${BASE_URL}${path}`;
}
