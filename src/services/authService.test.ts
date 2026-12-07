import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { API_BASE_URL } from './apiClient';
import { API_ROUTES } from './apiRoutes';

// Mockeamos fetch global. El stub se instala en cada test (beforeEach)
// porque el afterEach hace unstubAllGlobals() y de lo contrario los
// tests 2+ usarían el fetch real (ECONNREFUSED a localhost:3000).
const mockFetch = vi.fn();

describe('authService', () => {
  beforeEach(() => {
    mockFetch.mockReset();
    vi.stubGlobal('fetch', mockFetch);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  describe('logIn', () => {
    it('POSTea las credenciales a la ruta de login declarada en API_ROUTES', async () => {
      const responseData = { accessToken: 'a', refreshToken: 'r' };
      mockFetch.mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue(responseData),
      } as unknown as Response);

      const { logIn } = await import('./authService');
      const result = await logIn({
        emailOrUsername: 'piloto',
        password: 'secreta12',
      });

      expect(mockFetch).toHaveBeenCalledWith(
        `${API_BASE_URL}${API_ROUTES.AUTH.LOGIN}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            emailOrUsername: 'piloto',
            password: 'secreta12',
          }),
        },
      );
      expect(result).toEqual(responseData);
    });
  });

  describe('signIn', () => {
    it('POSTea el alta como usuario común a la ruta de registro declarada en API_ROUTES', async () => {
      const responseData = { message: 'ok' };
      mockFetch.mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue(responseData),
      } as unknown as Response);
      const payload = {
        userName: 'piloto',
        realName: 'Piloto Uno',
        email: 'piloto@test.com',
        password: 'secreta12',
      };

      const { signIn } = await import('./authService');
      const result = await signIn(payload);

      expect(mockFetch).toHaveBeenCalledWith(
        `${API_BASE_URL}${API_ROUTES.AUTH.REGISTER}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, type: 'common' }),
        },
      );
      expect(result).toEqual(responseData);
    });
  });

  describe('logout', () => {
    it('POSTea el grant a la ruta de logout con el refresh guardado y limpia los tokens', async () => {
      localStorage.setItem('accessToken', 'access-1');
      localStorage.setItem('refreshToken', 'refresh-1');
      localStorage.setItem('user', JSON.stringify({ userName: 'piloto' }));
      mockFetch.mockResolvedValue({ ok: true } as unknown as Response);

      const { logout } = await import('./authService');
      await logout();

      expect(mockFetch).toHaveBeenCalledWith(
        `${API_BASE_URL}${API_ROUTES.AUTH.LOGOUT}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: 'refresh-1' }),
        },
      );
      expect(localStorage.getItem('accessToken')).toBeNull();
      expect(localStorage.getItem('refreshToken')).toBeNull();
      expect(localStorage.getItem('user')).toBeNull();
    });

    it('sin refresh guardado limpia la sesión sin POSTear', async () => {
      localStorage.setItem('accessToken', 'access-1');

      const { logout } = await import('./authService');
      await logout();

      expect(mockFetch).not.toHaveBeenCalled();
      expect(localStorage.getItem('accessToken')).toBeNull();
    });

    it('best-effort: si el POST falla, igual limpia y no propaga el error', async () => {
      localStorage.setItem('refreshToken', 'refresh-1');
      mockFetch.mockRejectedValue(new Error('network down'));

      const { logout } = await import('./authService');
      await expect(logout()).resolves.toBeUndefined();

      expect(localStorage.getItem('refreshToken')).toBeNull();
    });
  });

  describe('forgotPassword', () => {
    it('éxito: POST a la ruta de forgot-password con JSON, sin token y devuelve data', async () => {
      const responseData = { message: 'ok' };
      mockFetch.mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue(responseData),
      } as unknown as Response);

      const { forgotPassword } = await import('./authService');
      const result = await forgotPassword('test@example.com');

      expect(mockFetch).toHaveBeenCalledWith(
        `${API_BASE_URL}${API_ROUTES.AUTH.FORGOT_PASSWORD}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: 'test@example.com' }),
        }
      );
      expect(result).toEqual(responseData);
    });

    it('error HTTP con message: lanza Error con ese mensaje', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        json: vi.fn().mockResolvedValue({ message: 'X' }),
      } as unknown as Response);

      const { forgotPassword } = await import('./authService');
      await expect(forgotPassword('test@example.com')).rejects.toThrow('X');
    });

    it('error HTTP sin message: lanza fallback por defecto', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        json: vi.fn().mockResolvedValue({}),
      } as unknown as Response);

      const { forgotPassword } = await import('./authService');
      await expect(forgotPassword('test@example.com')).rejects.toThrow(
        'Error al enviar el email de recuperación'
      );
    });
  });

  describe('resetPassword', () => {
    it('POSTea token y newPassword a la ruta declarada en API_ROUTES', async () => {
      const responseData = { message: 'ok' };
      mockFetch.mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue(responseData),
      } as unknown as Response);

      const { resetPassword } = await import('./authService');
      const result = await resetPassword({
        token: 'token-1',
        newPassword: 'secreta1',
      });

      expect(mockFetch).toHaveBeenCalledWith(
        `${API_BASE_URL}${API_ROUTES.AUTH.RESET_PASSWORD}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: 'token-1', newPassword: 'secreta1' }),
        }
      );
      expect(result).toEqual(responseData);
    });

    it('error HTTP con message: lanza Error con ese mensaje', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        json: vi.fn().mockResolvedValue({ message: 'Token expirado' }),
      } as unknown as Response);

      const { resetPassword } = await import('./authService');
      await expect(
        resetPassword({ token: 'token-1', newPassword: 'secreta1' })
      ).rejects.toThrow('Token expirado');
    });

    it('error HTTP sin message: lanza fallback por defecto', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        json: vi.fn().mockResolvedValue({}),
      } as unknown as Response);

      const { resetPassword } = await import('./authService');
      await expect(
        resetPassword({ token: 'token-1', newPassword: 'secreta1' })
      ).rejects.toThrow('Error al restablecer la contraseña');
    });
    it('es un endpoint público: no adjunta Authorization aunque haya sesión guardada', async () => {
      localStorage.setItem('accessToken', 'access-1');
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        json: vi.fn().mockResolvedValue({ message: 'ok' }),
      } as unknown as Response);

      const { resetPassword } = await import('./authService');
      await resetPassword({ token: 'token-1', newPassword: 'secreta12' });

      const [, options] = mockFetch.mock.calls[0] as [string, RequestInit];
      expect(new Headers(options.headers).has('Authorization')).toBe(false);
    });

    it('ante un 401 no intenta refrescar la sesión y lanza el mensaje del servidor', async () => {
      localStorage.setItem('accessToken', 'access-1');
      localStorage.setItem('refreshToken', 'refresh-1');
      const unauthorized = {
        ok: false,
        status: 401,
        json: vi.fn().mockResolvedValue({ message: 'Token de recuperación inválido' }),
      };
      mockFetch.mockResolvedValue({
        ...unauthorized,
        clone: () => unauthorized,
      } as unknown as Response);

      const { resetPassword } = await import('./authService');
      await expect(
        resetPassword({ token: 'token-1', newPassword: 'secreta12' })
      ).rejects.toThrow('Token de recuperación inválido');

      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(localStorage.getItem('refreshToken')).toBe('refresh-1');
    });
  });
});
