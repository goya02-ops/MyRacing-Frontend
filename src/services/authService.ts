import { API_BASE_URL, clearStoredSession } from './apiClient';
import { API_ROUTES } from './apiRoutes';
import { errorMessageFrom } from './apiError';

// La UI maneja la sesión a través de esta capa: apiClient es interno a services.
export { clearStoredSession, setAuthFailureHandler } from './apiClient';

export async function logIn(payload: {
  emailOrUsername: string;
  password: string;
}) {
  const response = await fetch(`${API_BASE_URL}${API_ROUTES.AUTH.LOGIN}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Error al iniciar sesión');
  return data;
}

export async function signIn(payload: {
  userName: string;
  realName: string;
  email: string;
  password: string;
}) {
  const response = await fetch(`${API_BASE_URL}${API_ROUTES.AUTH.REGISTER}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, type: 'common' }),
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Error al registrarse');
  return data;
}

export async function forgotPassword(email: string) {
  const response = await fetch(`${API_BASE_URL}${API_ROUTES.AUTH.FORGOT_PASSWORD}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Error al enviar el email de recuperación');
  }
  return data;
}

export type ResetPasswordPayload = {
  token: string;
  newPassword: string;
};

export async function resetPassword(payload: ResetPasswordPayload) {
  const response = await fetch(`${API_BASE_URL}${API_ROUTES.AUTH.RESET_PASSWORD}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(
      await errorMessageFrom(response, 'Error al restablecer la contraseña'),
    );
  }

  return response.json();
}

export function getStoredUser() {
  const userStr = localStorage.getItem('user');
  return userStr ? JSON.parse(userStr) : null;
}

export function isAuthenticated() {
  return !!localStorage.getItem('accessToken');
}

export function isAdmin() {
  const user = getStoredUser();
  return user && (user.type === 'Admin' || user.type === 'admin');
}

export async function logout() {
  const refreshToken = localStorage.getItem('refreshToken');
  if (refreshToken) {
    try {
      await fetch(`${API_BASE_URL}${API_ROUTES.AUTH.LOGOUT}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
    } catch (error) {
      console.error('Error al hacer logout:', error);
    }
  }
  clearStoredSession();
}
