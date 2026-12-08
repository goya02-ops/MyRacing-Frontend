import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

import UserProfile from './UserProfile';
import { toast } from '../../../components/ui/useToast.ts';

// El perfil "no disponible" es el caso que antes disparaba el toast en el
// cuerpo del render (spam por re-render).
const profile = vi.hoisted(() => ({
  user: null as unknown,
  formData: null as unknown,
  loading: false,
}));

vi.mock('../hooks/useUserProfile.ts', () => ({
  useUserProfile: () => ({
    user: profile.user,
    results: [],
    formData: profile.formData,
    loading: profile.loading,
    isEditing: false,
    saving: false,
    stats: { totalRaces: 0, victories: 0, podiums: 0 },
    handleStartEdit: vi.fn(),
    handleChange: vi.fn(),
    handleSave: vi.fn(),
    handleCancel: vi.fn(),
  }),
}));

vi.mock('../../../components/ui/useToast.ts', () => ({
  toast: vi.fn(),
}));

const mockToast = vi.mocked(toast);

describe('UserProfile (BE #63: toast fuera del render)', () => {
  beforeEach(() => {
    mockToast.mockReset();
    profile.user = null;
    profile.formData = null;
    profile.loading = false;
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('avisa el error de carga una sola vez, aunque haya re-renders', () => {
    const { rerender } = render(
      <MemoryRouter>
        <UserProfile />
      </MemoryRouter>
    );
    rerender(
      <MemoryRouter>
        <UserProfile />
      </MemoryRouter>
    );
    rerender(
      <MemoryRouter>
        <UserProfile />
      </MemoryRouter>
    );

    expect(mockToast).toHaveBeenCalledTimes(1);
    expect(mockToast).toHaveBeenCalledWith({
      title: 'Error de Carga',
      description: 'No se pudo cargar el perfil de usuario.',
      variant: 'error',
    });
  });

  it('alterna la tarjeta activa entre Datos Personales e Historial de Carreras', async () => {
    const mockUser = {
      id: 1,
      userName: 'luchito',
      realName: 'Luciano Marini',
      email: 'lucho@test.com',
      type: 'common',
    };
    profile.user = mockUser;
    profile.formData = mockUser;

    render(
      <MemoryRouter>
        <UserProfile />
      </MemoryRouter>
    );

    const dataTab = screen.getByRole('tab', { name: /datos personales/i });
    const historyTab = screen.getByRole('tab', {
      name: /historial de carreras/i,
    });
    expect(dataTab).toHaveAttribute('aria-selected', 'true');
    expect(historyTab).toHaveAttribute('aria-selected', 'false');

    await userEvent.click(
      screen.getByRole('button', { name: /traer historial de carreras al frente/i })
    );

    expect(historyTab).toHaveAttribute('aria-selected', 'true');
    expect(dataTab).toHaveAttribute('aria-selected', 'false');

    await userEvent.click(dataTab);
    expect(dataTab).toHaveAttribute('aria-selected', 'true');
  });

  it('cuando loading es true, renderiza el loader en flujo con fondo #050505 sin position fixed', () => {
    profile.loading = true;

    const { container } = render(
      <MemoryRouter>
        <UserProfile />
      </MemoryRouter>
    );

    expect(screen.getByText('Cargando usuario')).toBeInTheDocument();
    const wrapper = container.firstElementChild;
    expect(wrapper).toHaveClass('min-h-screen', 'bg-[#050505]');
    expect(wrapper).not.toHaveClass('fixed');
  });
});
