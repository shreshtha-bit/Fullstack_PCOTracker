const TOKEN_KEY = 'pcosync_token';
const API_BASE = import.meta.env.VITE_API_URL || '/api';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  health: () => request('/health'),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  demoLogin: () => request('/auth/demo', { method: 'POST' }),
  getMe: () => request('/auth/me'),
  updateMe: (body) => request('/auth/me', { method: 'PUT', body: JSON.stringify(body) }),
  getDashboard: () => request('/dashboard'),
  getReport: () => request('/reports/summary'),

  listCycles: () => request('/cycles'),
  createCycle: (body) => request('/cycles', { method: 'POST', body: JSON.stringify(body) }),
  deleteCycle: (id) => request(`/cycles/${id}`, { method: 'DELETE' }),

  listSymptoms: () => request('/symptoms'),
  createSymptom: (body) => request('/symptoms', { method: 'POST', body: JSON.stringify(body) }),
  deleteSymptom: (id) => request(`/symptoms/${id}`, { method: 'DELETE' }),

  listWellness: () => request('/wellness'),
  createWellness: (body) => request('/wellness', { method: 'POST', body: JSON.stringify(body) }),
  deleteWellness: (id) => request(`/wellness/${id}`, { method: 'DELETE' }),

  listLabs: () => request('/labs'),
  createLab: (body) => request('/labs', { method: 'POST', body: JSON.stringify(body) }),
  deleteLab: (id) => request(`/labs/${id}`, { method: 'DELETE' }),
};

