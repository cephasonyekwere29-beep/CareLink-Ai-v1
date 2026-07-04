// src/api/client.ts
import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true, // sends/receives the httpOnly refresh cookie
});

// Filled in by AuthContext once it has a token / setter.
let accessToken: string | null = null;
let onTokenRefreshed: ((token: string) => void) | null = null;
let onRefreshFailed: (() => void) | null = null;

export function setAccessToken(token: string | null) { accessToken = token; }
export function registerAuthHandlers(
  {
    refreshed,
    failed,
  }: {
    refreshed: (token: string) => void,
    failed: () => void
  }
) {
  onTokenRefreshed = refreshed;
  onRefreshFailed = failed;
}

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

let isRefreshing = false;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry && !isRefreshing) {
      isRefreshing = true;
      original._retry = true;
      try {
        const res = await api.post('/auth/refresh');
        const newToken = res.data.accessToken;
        setAccessToken(newToken);
        onTokenRefreshed?.(newToken);
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original); // retry the original request, silently
      } catch {
        onRefreshFailed?.();
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  }
);