import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { mockReducedMotion } from '../../../test/fixtures/availableRaces';
import * as simulatorImages from '../utils/simulatorImages';
import type { SimulatorGroup } from '../utils/simulatorGroups';
import { SimulatorArcSelector } from './SimulatorArcSelector';

const simulatorGroupsFixture: SimulatorGroup[] = [
  {
    simulator: { id: 1, name: 'Assetto Corsa Competizione', status: 'active' },
    categoriesCount: 2,
    combinationsCount: 4,
  },
  {
    simulator: { id: 2, name: 'iRacing', status: 'active' },
    categoriesCount: 1,
    combinationsCount: 2,
  },
  {
    simulator: { id: 3, name: 'Automobilista 2', status: 'active' },
    categoriesCount: 3,
    combinationsCount: 5,
  },
];

describe('SimulatorArcSelector', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('con 0 simuladores muestra estado vacío y conserva el heading Carreras Disponibles', () => {
    render(
      <SimulatorArcSelector groups={[]} onSelectSimulator={vi.fn()} />,
    );

    expect(
      screen.getByRole('heading', { name: /carreras disponibles/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('No hay combinaciones vigentes.'),
    ).toBeInTheDocument();
  });

  it('con 1 simulador oculta flechas de navegación y permite ingresar con Ver carreras', async () => {
    const onSelectSimulator = vi.fn();

    render(
      <SimulatorArcSelector
        groups={[simulatorGroupsFixture[0]]}
        onSelectSimulator={onSelectSimulator}
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'Assetto Corsa Competizione' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('2 categorías · 4 combinaciones activas'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Siguiente simulador' }),
    ).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Ver carreras' }));
    expect(onSelectSimulator).toHaveBeenCalledTimes(1);
    expect(onSelectSimulator).toHaveBeenCalledWith(
      simulatorGroupsFixture[0].simulator,
    );
  });

  it('con 2 simuladores rota al clickear la tarjeta lateral y selecciona al clickear la del ápice', async () => {
    const onSelectSimulator = vi.fn();

    render(
      <SimulatorArcSelector
        groups={simulatorGroupsFixture.slice(0, 2)}
        onSelectSimulator={onSelectSimulator}
      />,
    );

    const iracingCard = screen.getByRole('button', { name: 'iRacing' });
    expect(iracingCard).toHaveAttribute('data-active', 'false');

    await userEvent.click(iracingCard);
    expect(onSelectSimulator).not.toHaveBeenCalled();
    expect(iracingCard).toHaveAttribute('data-active', 'true');
    expect(
      screen.getByRole('heading', { name: 'iRacing' }),
    ).toBeInTheDocument();

    await userEvent.click(iracingCard);
    expect(onSelectSimulator).toHaveBeenCalledWith(
      simulatorGroupsFixture[1].simulator,
    );
  });

  it('con 3+ simuladores rota con flechas, teclado y swipe horizontal', async () => {
    const onSelectSimulator = vi.fn();

    render(
      <SimulatorArcSelector
        groups={simulatorGroupsFixture}
        onSelectSimulator={onSelectSimulator}
      />,
    );

    const nextButtons = screen.getAllByRole('button', {
      name: 'Siguiente simulador',
    });
    await userEvent.click(nextButtons[0]);
    expect(
      screen.getByRole('heading', { name: 'iRacing' }),
    ).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(
      screen.getByRole('heading', { name: 'Automobilista 2' }),
    ).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(
      screen.getByRole('heading', { name: 'iRacing' }),
    ).toBeInTheDocument();

    const stage = screen.getByTestId('simulator-arc-stage');
    fireEvent.pointerDown(stage, { clientX: 280 });
    fireEvent.pointerMove(stage, { clientX: 180 });
    fireEvent.pointerUp(stage, { clientX: 170 });
    expect(
      screen.getByRole('heading', { name: 'Automobilista 2' }),
    ).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Enter' });
    expect(onSelectSimulator).toHaveBeenCalledWith(
      simulatorGroupsFixture[2].simulator,
    );
  });

  it('respeta prefers-reduced-motion sin romper el render', () => {
    mockReducedMotion();

    render(
      <SimulatorArcSelector
        groups={simulatorGroupsFixture}
        onSelectSimulator={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('button', { name: 'Assetto Corsa Competizione' }),
    ).toHaveAttribute('data-active', 'true');
  });

  it('muestra la foto de fondo del simulador activo cuando existe y la cambia al rotar', async () => {
    vi.spyOn(simulatorImages, 'resolveSimulatorBackground').mockImplementation(
      (name) =>
        name === 'iRacing'
          ? '/assets/bg-iracing.jpg'
          : '/assets/bg-acc.jpg',
    );

    render(
      <SimulatorArcSelector
        groups={simulatorGroupsFixture.slice(0, 2)}
        onSelectSimulator={vi.fn()}
      />,
    );

    expect(screen.getByTestId('simulator-arc-bg')).toHaveAttribute(
      'src',
      '/assets/bg-acc.jpg',
    );

    await userEvent.click(screen.getByRole('button', { name: 'iRacing' }));

    expect(screen.getByTestId('simulator-arc-bg')).toHaveAttribute(
      'src',
      '/assets/bg-iracing.jpg',
    );
  });

  it('inicia posicionado en el simulador indicado por initialSimulatorId al volver', () => {
    render(
      <SimulatorArcSelector
        groups={simulatorGroupsFixture}
        initialSimulatorId={2}
        onSelectSimulator={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'iRacing' })).toHaveAttribute(
      'data-active',
      'true',
    );
    expect(
      screen.getByRole('heading', { name: 'iRacing' }),
    ).toBeInTheDocument();
  });
});
