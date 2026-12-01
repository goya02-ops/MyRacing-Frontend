import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { FormUserTypeSelect } from './FormUserTypeSelect';

describe('FormUserTypeSelect', () => {
  afterEach(() => cleanup());

  it('con userType "premium" muestra la etiqueta "Premium" seleccionada', () => {
    render(
      <FormUserTypeSelect
        form={{ userType: 'premium' }}
        onSelectChange={vi.fn()}
      />,
    );

    expect(screen.getByLabelText('Tipo de Usuario')).toHaveTextContent(
      'Premium',
    );
  });

  it('con userType "common" muestra la etiqueta "Común" seleccionada', () => {
    render(
      <FormUserTypeSelect
        form={{ userType: 'common' }}
        onSelectChange={vi.fn()}
      />,
    );

    expect(screen.getByLabelText('Tipo de Usuario')).toHaveTextContent(
      'Común',
    );
  });

  it('ofrece las opciones con texto "Común" y "Premium"', async () => {
    render(
      <FormUserTypeSelect
        form={{ userType: 'common' }}
        onSelectChange={vi.fn()}
      />,
    );

    await userEvent.click(screen.getByLabelText('Tipo de Usuario'));

    expect(screen.getByRole('option', { name: 'Común' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Premium' })).toBeInTheDocument();
  });

  it('elegir "Premium" notifica el valor de datos "premium"', async () => {
    const onSelectChange = vi.fn();
    render(
      <FormUserTypeSelect
        form={{ userType: 'common' }}
        onSelectChange={onSelectChange}
      />,
    );

    await userEvent.click(screen.getByLabelText('Tipo de Usuario'));
    await userEvent.click(screen.getByRole('option', { name: 'Premium' }));

    expect(onSelectChange).toHaveBeenCalledWith('userType', 'premium');
  });

  it('elegir "Común" notifica el valor de datos "common"', async () => {
    const onSelectChange = vi.fn();
    render(
      <FormUserTypeSelect
        form={{ userType: 'premium' }}
        onSelectChange={onSelectChange}
      />,
    );

    await userEvent.click(screen.getByLabelText('Tipo de Usuario'));
    await userEvent.click(screen.getByRole('option', { name: 'Común' }));

    expect(onSelectChange).toHaveBeenCalledWith('userType', 'common');
  });
});
