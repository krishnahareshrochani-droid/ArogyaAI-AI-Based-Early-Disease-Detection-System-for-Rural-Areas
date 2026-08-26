/**
 * Axios API client with automatic retry and an offline request queue.
 * All network use is OPTIONAL – the app's core features work without it.
 * When offline, mutating requests are queued and flushed on reconnect
 * (see services/sync.js) so no health record is ever lost.
 */
import axios from 'axios';
import { getToken } from './auth';
import { SYNC } from '../config/constants';

const BASE_URL = process.env.API_BASE_URL || 'https://api.arogyaai.in/api/v1';

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT to every request.
api.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Retry on transient failures (429 / 5xx / network) with backoff.
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const cfg = error.config || {};
    cfg.__retryCount = cfg.__retryCount || 0;
    const status = error.response ? error.response.status : 0;
    const transient = !error.response || status === 429 || status >= 500;
    if (transient && cfg.__retryCount < SYNC.RETRY_ATTEMPTS) {
      cfg.__retryCount += 1;
      await new Promise((r) => setTimeout(r, SYNC.RETRY_DELAY_MS * cfg.__retryCount));
      return api(cfg);
    }
    return Promise.reject(error);
  }
);

/* ---- typed helpers ----------------------------------------------------- */

export async function postHealthRecord(payload) {
  return api.post('/records', payload);
}

export async function fetchHealthCentres(lat, lng, radiusKm = 100) {
  return api.get('/health-centres', { params: { lat, lng, radiusKm } });
}

export async function fetchModelVersions() {
  return api.get('/models/versions');
}

export async function fetchDiseaseTrends(disease) {
  return api.get('/analytics/trends', { params: { disease } });
}

export default api;
