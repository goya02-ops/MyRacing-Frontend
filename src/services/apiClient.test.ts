import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  API_BASE_URL,
  fetchWithAuth,
  setAuthFailureHandler,
} from './apiClient';
import { API_ROUTES } from './apiRoutes';

function createJsonResponse(
  status: number,
  body: unknown,
): Response {
  const ok = status >= 200 && status < 300;
  const makeCloneable = (): Response =>
    ({
      ok,
      status,
      json: vi.fn().mockResolvedValue(body),
      clone: () => makeCloneable(),
    }) as unknown as Response;

  return makeCloneable();
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('apiClient / fetchWithAuth', () => {
  const mockFetch = vi.fn();

  beforeEach(() => {
    localStorage.clear();
    mockFetch.mockReset();
    setAuthFailureHandler(null);
    vi.stubGlobal('fetch', mockFetch);
  });

  afterEach(() => {
    setAuthFailureHandler(null);
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('adjunta Authorization y preserva método, headers personalizados (Headers y objeto) y body', async () => {
    localStorage.setItem('accessToken', 'token-inicial');
    mockFetch.mockResolvedValue(createJsonResponse(200, { ok: true }));

    const customHeaders = new Headers({ 'X-Trace-Id': 'abc-123' });
    const res = await fetchWithAuth('/combinations', {
      method: 'POST',
      headers: customHeaders,
      body: JSON.stringify({ lapsNumber: 10 }),
    });

    expect(res.ok).toBe(true);
    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [calledUrl, calledOptions] = mockFetch.mock.calls[0];
    expect(calledUrl).toBe(`${API_BASE_URL}/combinations`);
    expect(calledOptions.method).toBe('POST');
    expect(calledOptions.body).toBe(JSON.stringify({ lapsNumber: 10 }));
    const sentHeaders = new Headers(calledOptions.headers);
    expect(sentHeaders.get('Content-Type')).toBe('application/json');
    expect(sentHeaders.get('X-Trace-Id')).toBe('abc-123');
    expect(sentHeaders.get('Authorization')).toBe('Bearer token-inicial');
  });

  it('refresca automáticamente ante 401, guarda el nuevo accessToken y reintenta preservando la request original', async () => {
    localStorage.setItem('accessToken', 'token-vencido');
    localStorage.setItem('refreshToken', 'refresh-valido');

    mockFetch
      .mockResolvedValueOnce(
        createJsonResponse(401, { message: 'Token expirado' }),
      )
      .mockResolvedValueOnce(
        createJsonResponse(200, { accessToken: 'token-nuevo' }),
      )
      .mockResolvedValueOnce(
        createJsonResponse(200, { data: { id: 1 } }),
      );

    const payload = JSON.stringify({ realName: 'Franco' });
    const res = await fetchWithAuth('/users/me', {
      method: 'PATCH',
      headers: { 'X-Custom': '1' },
      body: payload,
    });

    expect(res.status).toBe(200);
    expect(localStorage.getItem('accessToken')).toBe('token-nuevo');
    expect(mockFetch).toHaveBeenCalledTimes(3);
    expect(mockFetch).toHaveBeenNthCalledWith(
      2,
      `${API_BASE_URL}${API_ROUTES.AUTH.REFRESH}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: 'refresh-valido' }),
      },
    );
    expect(mockFetch).toHaveBeenNthCalledWith(3, `${API_BASE_URL}/users/me`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'X-Custom': '1',
        Authorization: 'Bearer token-nuevo',
      },
      body: payload,
    });
  });

  it('compatibilidad transitoria: refresca ante 403 con mensaje "Token inválido o expirado"', async () => {
    localStorage.setItem('accessToken', 'token-vencido');
    localStorage.setItem('refreshToken', 'refresh-valido');

    mockFetch
      .mockResolvedValueOnce(
        createJsonResponse(403, { message: 'Token inválido o expirado' }),
      )
      .mockResolvedValueOnce(
        createJsonResponse(200, { accessToken: 'token-renovado' }),
      )
      .mockResolvedValueOnce(createJsonResponse(200, { data: [] }));

    const res = await fetchWithAuth('/simulators');

    expect(res.status).toBe(200);
    expect(localStorage.getItem('accessToken')).toBe('token-renovado');
    expect(mockFetch).toHaveBeenCalledTimes(3);
  });

  it('no dispara refresh ni cierra sesión ante 403 por falta de permisos (requireAdmin)', async () => {
    localStorage.setItem('accessToken', 'token-comun');
    localStorage.setItem('refreshToken', 'refresh-valido');
    localStorage.setItem('user', JSON.stringify({ id: 5, type: 'common' }));
    const onFailure = vi.fn();
    setAuthFailureHandler(onFailure);

    mockFetch.mockResolvedValueOnce(
      createJsonResponse(403, {
        message: 'Se requieren permisos de administrador',
      }),
    );

    const res = await fetchWithAuth('/categories', { method: 'POST' });

    expect(res.status).toBe(403);
    await expect(res.json()).resolves.toEqual({
      message: 'Se requieren permisos de administrador',
    });
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(onFailure).not.toHaveBeenCalled();
    expect(localStorage.getItem('accessToken')).toBe('token-comun');
  });

  it('single-flight: múltiples requests simultáneas comparten un único POST /auth/refresh', async () => {
    localStorage.setItem('accessToken', 'token-vencido');
    localStorage.setItem('refreshToken', 'refresh-valido');

    const refreshGate = deferred<Response>();

    mockFetch.mockImplementation((url: string) => {
      if (url.endsWith('/auth/refresh')) {
        return refreshGate.promise;
      }
      const tokenNow = localStorage.getItem('accessToken');
      if (tokenNow === 'token-vencido') {
        return Promise.resolve(createJsonResponse(401, { message: 'Expired' }));
      }
      return Promise.resolve(createJsonResponse(200, { ok: true, url }));
    });

    const p1 = fetchWithAuth('/simulators');
    const p2 = fetchWithAuth('/categories');
    const p3 = fetchWithAuth('/circuits');

    await vi.waitFor(() => {
      const refreshCalls = mockFetch.mock.calls.filter((call) =>
        String(call[0]).endsWith('/auth/refresh'),
      );
      expect(refreshCalls).toHaveLength(1);
    });

    refreshGate.resolve(
      createJsonResponse(200, { accessToken: 'token-fresco' }),
    );

    const [r1, r2, r3] = await Promise.all([p1, p2, p3]);
    expect(r1.status).toBe(200);
    expect(r2.status).toBe(200);
    expect(r3.status).toBe(200);

    const refreshCalls = mockFetch.mock.calls.filter((call) =>
      String(call[0]).endsWith('/auth/refresh'),
    );
    expect(refreshCalls).toHaveLength(1);
  });

  it('si el refresh falla con 403 en paralelo, rechaza todas las requests en espera sin colgarlas, limpia la sesión y redirige una sola vez', async () => {
    localStorage.setItem('accessToken', 'token-vencido');
    localStorage.setItem('refreshToken', 'refresh-revocado');
    localStorage.setItem('user', JSON.stringify({ id: 1, userName: 'lucho' }));

    const onFailure = vi.fn();
    setAuthFailureHandler(onFailure);

    const refreshGate = deferred<Response>();
    mockFetch.mockImplementation((url: string) => {
      if (url.endsWith('/auth/refresh')) {
        return refreshGate.promise;
      }
      return Promise.resolve(
        createJsonResponse(401, { message: 'Token expired' }),
      );
    });

    const p1 = fetchWithAuth('/users/me');
    const p2 = fetchWithAuth('/simulators');
    const p3 = fetchWithAuth('/combinations');

    await vi.waitFor(() => {
      const refreshCalls = mockFetch.mock.calls.filter((call) =>
        String(call[0]).endsWith('/auth/refresh'),
      );
      expect(refreshCalls).toHaveLength(1);
    });

    refreshGate.resolve(
      createJsonResponse(403, { message: 'Refresh token revocado' }),
    );

    const results = await Promise.allSettled([p1, p2, p3]);
    expect(results.every((r) => r.status === 'rejected')).toBe(true);
    expect(onFailure).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem('accessToken')).toBeNull();
    expect(localStorage.getItem('refreshToken')).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
  });

  it('evita bucles infinitos si el retry también devuelve 401', async () => {
    localStorage.setItem('accessToken', 'token-vencido');
    localStorage.setItem('refreshToken', 'refresh-valido');

    mockFetch
      .mockResolvedValueOnce(createJsonResponse(401, { message: 'Expired' }))
      .mockResolvedValueOnce(
        createJsonResponse(200, { accessToken: 'token-nuevo-pero-invalido' }),
      )
      .mockResolvedValueOnce(
        createJsonResponse(401, { message: 'Still unauthorized' }),
      );

    const res = await fetchWithAuth('/users/me');

    expect(res.status).toBe(401);
    expect(mockFetch).toHaveBeenCalledTimes(3);
  });

  it('si no hay refreshToken cuando llega 401 con sesión previa, limpia sesión y llama authFailureHandler sin llamar a /auth/refresh', async () => {
    localStorage.setItem('accessToken', 'token-suelto');
    localStorage.setItem('user', JSON.stringify({ id: 2 }));
    const onFailure = vi.fn();
    setAuthFailureHandler(onFailure);

    mockFetch.mockResolvedValueOnce(createJsonResponse(401, {}));

    await expect(fetchWithAuth('/users/me')).rejects.toThrow(
      'Refresh token missing',
    );
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(onFailure).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem('accessToken')).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
  });

  it('no dispara refresh si no hay tokens de sesión guardados (endpoint público)', async () => {
    const onFailure = vi.fn();
    setAuthFailureHandler(onFailure);

    mockFetch.mockResolvedValueOnce(createJsonResponse(401, {}));

    const res = await fetchWithAuth('/auth/reset-password', { method: 'POST' });

    expect(res.status).toBe(401);
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(onFailure).not.toHaveBeenCalled();
  });
});
