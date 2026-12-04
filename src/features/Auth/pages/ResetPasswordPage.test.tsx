import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  render,
  screen,
  fireEvent,
  waitFor,
  cleanup,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('../../../services/authService', async () => {
  const actual = await vi.importActual<
    typeof import('../../../services/authService')
  >('../../../services/authService');
  return {
    ...actual,
    resetPassword: vi.fn(),
  };
});

import * as authService from '../../../services/authService';
import ResetPasswordPage from './ResetPasswordPage';

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });

  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/reset-password?token=abc']}>
        <ResetPasswordPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function fillPasswords(newPassword: string, confirmPassword: string) {
  fireEvent.change(screen.getByPlaceholderText('Nueva contraseña'), {
    target: { value: newPassword },
  });
  fireEvent.change(screen.getByPlaceholderText('Confirmar contraseña'), {
    target: { value: confirmPassword },
  });
}

function submit() {
  fireEvent.click(
    screen.getByRole('button', { name: /restablecer contraseña/i }),
  );
}

describe('ResetPasswordPage', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('al enviar llama al servicio resetPassword con el token y la nueva contraseña', async () => {
    vi.mocked(authService.resetPassword).mockResolvedValue({ message: 'ok' });

    renderPage();
    fillPasswords('secreta1', 'secreta1');
    submit();

    await waitFor(() => {
      expect(authService.resetPassword).toHaveBeenCalledWith({
        token: 'abc',
        newPassword: 'secreta1',
      });
    });
  });

  it('si el servicio falla, muestra el mensaje de error', async () => {
    vi.mocked(authService.resetPassword).mockRejectedValue(
      new Error('Token expirado'),
    );

    renderPage();
    fillPasswords('secreta1', 'secreta1');
    submit();

    await waitFor(() => {
      expect(screen.getByText('Token expirado')).toBeInTheDocument();
    });
  });

  it('si el servicio resuelve, muestra la vista de éxito', async () => {
    vi.mocked(authService.resetPassword).mockResolvedValue({ message: 'ok' });

    renderPage();
    fillPasswords('secreta1', 'secreta1');
    submit();

    await waitFor(() => {
      expect(screen.getByText('Contraseña actualizada')).toBeInTheDocument();
    });
  });

  it('no llama al servicio si las contraseñas no coinciden', () => {
    renderPage();
    fillPasswords('secreta1', 'distinta1');
    submit();

    expect(screen.getByText('Las contraseñas no coinciden')).toBeInTheDocument();
    expect(authService.resetPassword).not.toHaveBeenCalled();
  });

  it('no llama al servicio si la contraseña es demasiado corta', () => {
    renderPage();
    fillPasswords('corta', 'corta');
    submit();

    expect(
      screen.getByText('La contraseña debe tener al menos 6 caracteres'),
    ).toBeInTheDocument();
    expect(authService.resetPassword).not.toHaveBeenCalled();
  });
});
