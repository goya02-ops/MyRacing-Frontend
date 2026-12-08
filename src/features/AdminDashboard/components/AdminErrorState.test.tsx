import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AdminErrorState } from './AdminErrorState';

describe('AdminErrorState', () => {
  afterEach(() => cleanup());

  it('renderiza alerta con mensaje, detalle y botón Reintentar', async () => {
    const onRetry = vi.fn();
    render(
      <AdminErrorState
        message="No se pudieron cargar los datos"
        detail="Timeout 500"
        onRetry={onRetry}
      />
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(
      screen.getByText('No se pudieron cargar los datos')
    ).toBeInTheDocument();
    expect(screen.getByText('Timeout 500')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
