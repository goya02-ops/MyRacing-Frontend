import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  render,
  screen,
  waitFor,
  cleanup,
  act,
  fireEvent,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import { toast } from '../../../components/ui/useToast.ts';

// Estado de la página bajo control: con preferencia creada para que monte
// el Brick de pago.
const pageState = vi.hoisted(() => ({
  user: { realName: 'Piloto', userName: 'piloto', type: 'common' },
  membership: { price: 1500, dateFrom: '2026-01-01' },
  isLoading: false,
  isError: false,
  isPremium: false,
  isAdmin: false,
  preferenceId: 'pref-1' as string | null,
  isCreatingPreference: false,
  handleCreatePreference: vi.fn(),
  processPaymentAsync: vi.fn(),
}));

vi.mock('../hooks/useMembershipPayment.ts', () => ({
  useMembershipPage: () => ({ ...pageState }),
}));

// Brick bajo control: captura las props para disparar onError a mano.
const brickProps = vi.hoisted(() => ({
  current: null as null | { onError?: (error: unknown) => void },
}));

vi.mock('@mercadopago/sdk-react', () => ({
  initMercadoPago: vi.fn(),
  Payment: (props: { onError?: (error: unknown) => void }) => {
    brickProps.current = props;
    return <div data-testid="payment-brick" />;
  },
}));

vi.mock('../../../components/ui/useToast.ts', () => ({
  toast: vi.fn(),
}));

const mockToast = vi.mocked(toast);

describe('MembershipPage Brick (contrato: fallo visible, no silencioso)', () => {
  beforeEach(async () => {
    mockToast.mockReset();
    brickProps.current = null;
    // La página exige PUBLIC KEY para renderizar el contenido: se fija
    // antes del import dinámico porque se lee a nivel de módulo.
    vi.stubEnv('VITE_MP_PUBLIC_KEY', 'test-key');
    const { default: MembershipPage } = await import('./membershipPayment');
    render(
      <MemoryRouter>
        <MembershipPage />
      </MemoryRouter>
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('si el Brick de pago reporta un error, avisa con toast de error', async () => {
    await waitFor(() => {
      expect(screen.getByTestId('payment-brick')).toBeInTheDocument();
    });

    await act(async () => {
      brickProps.current?.onError?.(new Error('Brick caído'));
    });

    await waitFor(() => {
      expect(mockToast).toHaveBeenCalledWith({
        variant: 'error',
        title: 'Error en el medio de pago',
        description: 'Brick caído',
      });
    });
  });

  it('al hacer click en Volver a planes desde el paso 2 vuelve a la vista de planes', async () => {
    fireEvent.click(screen.getByRole('button', { name: /volver a planes/i }));

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /planes/i })
      ).toBeInTheDocument();
    });
    expect(screen.getByText('$1500')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /mejorar plan/i })
    ).toBeInTheDocument();
  });
});

describe('MembershipPage vista de planes', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    pageState.preferenceId = 'pref-1';
    pageState.isPremium = false;
    pageState.isAdmin = false;
  });

  it('muestra los planes Gratis y Premium y dispara handleCreatePreference al mejorar', async () => {
    pageState.preferenceId = null;
    pageState.handleCreatePreference.mockReset();
    vi.stubEnv('VITE_MP_PUBLIC_KEY', 'test-key');

    const { default: MembershipPage } = await import('./membershipPayment');
    render(
      <MemoryRouter>
        <MembershipPage />
      </MemoryRouter>
    );

    expect(screen.getByText('Gratis')).toBeInTheDocument();
    expect(screen.getByText('Premium')).toBeInTheDocument();
    expect(screen.getByText('$1500')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /mejorar plan/i }));
    expect(pageState.handleCreatePreference).toHaveBeenCalledTimes(1);
  });

  it('si el usuario ya es Premium muestra su badge y oculta MEJORAR PLAN', async () => {
    pageState.preferenceId = null;
    pageState.isPremium = true;
    vi.stubEnv('VITE_MP_PUBLIC_KEY', 'test-key');

    const { default: MembershipPage } = await import('./membershipPayment');
    render(
      <MemoryRouter>
        <MembershipPage />
      </MemoryRouter>
    );

    expect(screen.getByText('Tu plan · Premium')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /mejorar plan/i })
    ).not.toBeInTheDocument();
  });
});
