import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  render,
  screen,
  fireEvent,
  waitFor,
  cleanup,
  act,
} from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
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

const PAGE_WITH_TOKEN = '/reset-password?token=abc';
const LOGIN_MARKER = 'Pantalla de login';
const UNMOUNTED_MARKER = 'Página de reset desmontada';
const REDIRECT_DELAY_MS = 3000;
const TOO_SHORT_MESSAGE = 'La contraseña debe tener al menos 8 caracteres';

// El router y el QueryClient sobreviven al rerender: así se puede desmontar
// solo la página y observar si igual navega a /login.
function renderPage(initialEntry = PAGE_WITH_TOKEN) {
  const client = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });

  function Tree({ showPage }: { showPage: boolean }) {
    return (
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={[initialEntry]}>
          <Routes>
            <Route
              path="/reset-password"
              element={
                showPage ? <ResetPasswordPage /> : <p>{UNMOUNTED_MARKER}</p>
              }
            />
            <Route path="/login" element={<p>{LOGIN_MARKER}</p>} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    );
  }

  const view = render(<Tree showPage />);
  return {
    unmountPage: () => view.rerender(<Tree showPage={false} />),
  };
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

// Con fake timers el reloj queda quieto: se vacían las tareas pendientes
// (promesas y notificaciones de react-query) sin consumir la demora del redirect.
async function flushWithoutAdvancingClock() {
  for (let i = 0; i < 5; i++) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
  }
}

async function advanceClock(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

async function submitSuccessfullyWithFakeTimers() {
  vi.useFakeTimers();
  vi.mocked(authService.resetPassword).mockResolvedValue({ message: 'ok' });

  const page = renderPage();
  fillPasswords('secreta12', 'secreta12');
  submit();
  await flushWithoutAdvancingClock();
  expect(screen.getByText('Contraseña actualizada')).toBeInTheDocument();
  return page;
}

describe('ResetPasswordPage', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it('sin token muestra el aviso de token inválido y el link para pedir otro enlace', () => {
    renderPage('/reset-password');

    expect(screen.getByText('Token inválido')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /solicitar nuevo enlace/i }),
    ).toHaveAttribute('href', '/password-recovery');
    expect(
      screen.queryByPlaceholderText('Nueva contraseña'),
    ).not.toBeInTheDocument();
  });

  it('al enviar llama al servicio resetPassword con el token y la nueva contraseña', async () => {
    vi.mocked(authService.resetPassword).mockResolvedValue({ message: 'ok' });

    renderPage();
    fillPasswords('secreta12', 'secreta12');
    submit();

    await waitFor(() => {
      expect(authService.resetPassword).toHaveBeenCalledWith({
        token: 'abc',
        newPassword: 'secreta12',
      });
    });
  });

  it('si el servicio falla, muestra el mensaje de error', async () => {
    vi.mocked(authService.resetPassword).mockRejectedValue(
      new Error('Token expirado'),
    );

    renderPage();
    fillPasswords('secreta12', 'secreta12');
    submit();

    await waitFor(() => {
      expect(screen.getByText('Token expirado')).toBeInTheDocument();
    });
  });

  it('si el servicio resuelve, muestra la vista de éxito', async () => {
    vi.mocked(authService.resetPassword).mockResolvedValue({ message: 'ok' });

    renderPage();
    fillPasswords('secreta12', 'secreta12');
    submit();

    await waitFor(() => {
      expect(screen.getByText('Contraseña actualizada')).toBeInTheDocument();
    });
  });

  it('tras el éxito redirige al login recién cuando se cumple la demora', async () => {
    await submitSuccessfullyWithFakeTimers();

    await advanceClock(REDIRECT_DELAY_MS - 1);
    expect(screen.queryByText(LOGIN_MARKER)).not.toBeInTheDocument();

    await advanceClock(1);
    expect(screen.getByText(LOGIN_MARKER)).toBeInTheDocument();
  });

  it('si la página se desmonta antes de la demora, no redirige al login', async () => {
    const { unmountPage } = await submitSuccessfullyWithFakeTimers();

    unmountPage();
    await advanceClock(REDIRECT_DELAY_MS);

    expect(screen.queryByText(LOGIN_MARKER)).not.toBeInTheDocument();
    expect(screen.getByText(UNMOUNTED_MARKER)).toBeInTheDocument();
  });

  it('no llama al servicio si las contraseñas no coinciden', () => {
    renderPage();
    fillPasswords('secreta12', 'distinta12');
    submit();

    expect(screen.getByText('Las contraseñas no coinciden')).toBeInTheDocument();
    expect(authService.resetPassword).not.toHaveBeenCalled();
  });

  it('rechaza una contraseña de 7 caracteres sin llamar al servicio', () => {
    renderPage();
    fillPasswords('1234567', '1234567');
    submit();

    expect(screen.getByText(TOO_SHORT_MESSAGE)).toBeInTheDocument();
    expect(authService.resetPassword).not.toHaveBeenCalled();
  });

  it('acepta una contraseña de exactamente 8 caracteres', async () => {
    vi.mocked(authService.resetPassword).mockResolvedValue({ message: 'ok' });

    renderPage();
    fillPasswords('12345678', '12345678');
    submit();

    expect(screen.queryByText(TOO_SHORT_MESSAGE)).not.toBeInTheDocument();
    await waitFor(() => {
      expect(authService.resetPassword).toHaveBeenCalledWith({
        token: 'abc',
        newPassword: '12345678',
      });
    });
  });
});
