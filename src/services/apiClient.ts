import { API_ROUTES } from './apiRoutes';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

const ACCESS_TOKEN_KEY = 'accessToken';
const REFRESH_TOKEN_KEY = 'refreshToken';
const USER_STORAGE_KEY = 'user';

// Compatibilidad transitoria mientras el backend migra tokens vencidos/inválidos de 403 a 401.
const EXPIRED_TOKEN_MESSAGES = new Set([
  'token inválido o expirado',
  'token invalido o expirado',
]);

let refreshPromise: Promise<string> | null = null;
let authFailureHandler: (() => void) | null = null;

export function setAuthFailureHandler(handler: (() => void) | null): void {
  authFailureHandler = handler;
}

export function clearStoredSession(): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

function handleAuthFailure(): void {
  clearStoredSession();
  authFailureHandler?.();
}

function normalizeHeaders(headers?: HeadersInit): Record<string, string> {
  if (!headers) return {};
  if (headers instanceof Headers) {
    return Object.fromEntries(headers.entries());
  }
  if (Array.isArray(headers)) {
    return Object.fromEntries(headers);
  }
  return { ...headers };
}

function buildRequestHeaders(
  customHeaders: HeadersInit | undefined,
  token: string | null,
): Record<string, string> {
  const normalized = normalizeHeaders(customHeaders);
  let hasContentType = false;

  for (const key of Object.keys(normalized)) {
    const lower = key.toLowerCase();
    if (lower === 'content-type') hasContentType = true;
    if (lower === 'authorization' && token) {
      delete normalized[key];
    }
  }

  return {
    ...(hasContentType ? {} : { 'Content-Type': 'application/json' }),
    ...normalized,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function isAuthExpiredResponse(response: Response): Promise<boolean> {
  if (response.status === 401) return true;
  if (response.status !== 403) return false;
  if (typeof response.clone !== 'function') return false;

  try {
    const body = (await response.clone().json()) as { message?: unknown };
    if (typeof body?.message !== 'string') return false;
    return EXPIRED_TOKEN_MESSAGES.has(body.message.trim().toLowerCase());
  } catch {
    return false;
  }
}

async function requestTokenRefresh(): Promise<string> {
  const storedRefreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
  if (!storedRefreshToken) {
    handleAuthFailure();
    throw new Error('Refresh token missing');
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${API_ROUTES.AUTH.REFRESH}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: storedRefreshToken }),
    });
  } catch (error) {
    handleAuthFailure();
    throw error;
  }

  if (!response.ok) {
    handleAuthFailure();
    throw new Error('Refresh token expired');
  }

  const data = (await response.json()) as {
    accessToken?: unknown;
    refreshToken?: unknown;
  };
  if (typeof data?.accessToken !== 'string' || !data.accessToken) {
    handleAuthFailure();
    throw new Error('Invalid refresh response');
  }

  localStorage.setItem(ACCESS_TOKEN_KEY, data.accessToken);
  if (typeof data.refreshToken === 'string' && data.refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);
  }

  return data.accessToken;
}

function refreshAccessTokenSingleFlight(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = requestTokenRefresh().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

// No se usa actualmente, pero se conserva para utilidades externas.
export function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem(ACCESS_TOKEN_KEY);
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function fetchWithAuth(
  url: string,
  options: RequestInit = {},
): Promise<Response> {
  const initialToken = localStorage.getItem(ACCESS_TOKEN_KEY);
  const hasSession = Boolean(
    initialToken || localStorage.getItem(REFRESH_TOKEN_KEY),
  );
  const requestUrl = `${API_BASE_URL}${url}`;

  const response = await fetch(requestUrl, {
    ...options,
    headers: buildRequestHeaders(options.headers, initialToken),
  });

  if (url.includes(API_ROUTES.AUTH.REFRESH) || !hasSession) {
    return response;
  }

  const shouldRefresh = await isAuthExpiredResponse(response);
  if (!shouldRefresh) {
    return response;
  }

  // Si otra request paralela ya renovó el token justo antes, evitamos un segundo refresh.
  const latestToken = localStorage.getItem(ACCESS_TOKEN_KEY);
  const nextToken =
    !refreshPromise && latestToken && latestToken !== initialToken
      ? latestToken
      : await refreshAccessTokenSingleFlight();

  return fetch(requestUrl, {
    ...options,
    headers: buildRequestHeaders(options.headers, nextToken),
  });
}
