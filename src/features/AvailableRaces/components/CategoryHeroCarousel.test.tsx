import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type { Combination } from '../../../types/entities';
import { CategoryHeroCarousel } from './CategoryHeroCarousel';
import type { CategoryGroup } from '../utils/categoryGroups';

function makeCombination(
  id: number,
  circuitName: string,
  userType: 'common' | 'premium',
  simulatorName: string,
): Combination {
  return {
    id,
    dateFrom: '2026-01-01',
    dateTo: '2026-12-31T00:00:00.000Z',
    lapsNumber: 12,
    obligatoryStopsQuantity: 1,
    userType,
    raceIntervalMinutes: 30,
    circuitVersion: {
      id: id * 10,
      status: 'active',
      simulator: { id: 1, name: simulatorName, status: 'active' },
      circuit: {
        id: id * 100,
        denomination: circuitName,
        abbreviation: circuitName.slice(0, 3).toUpperCase(),
        description: '',
      },
    },
    categoryVersion: {
      id: id * 10,
      status: 'active',
      simulator: { id: 1, name: simulatorName, status: 'active' },
    },
  } as Combination;
}

const groupsFixture: CategoryGroup[] = [
  {
    key: 'category-1',
    id: 1,
    denomination: 'Categoria Test',
    abbreviation: 'GT3',
    description: 'Autos Gran Turismo 3',
    simulators: ['Assetto Corsa'],
    circuits: ['Circuito Test', 'Spa-Francorchamps'],
    combinations: [
      makeCombination(101, 'Circuito Test', 'common', 'Assetto Corsa'),
      makeCombination(102, 'Spa-Francorchamps', 'premium', 'Assetto Corsa'),
    ],
  },
  {
    key: 'category-2',
    id: 2,
    denomination: 'Fórmula 3',
    abbreviation: 'F3',
    description: 'Monoplazas rápidos',
    simulators: ['iRacing'],
    circuits: ['Autodromo Nazionale Monza'],
    combinations: [
      makeCombination(201, 'Autodromo Nazionale Monza', 'common', 'iRacing'),
    ],
  },
  {
    key: 'category-3',
    id: 3,
    denomination: 'Turismo Carretera',
    abbreviation: 'TC',
    description: '',
    simulators: ['Assetto Corsa'],
    circuits: ['Interlagos'],
    combinations: [
      makeCombination(301, 'Interlagos', 'common', 'Assetto Corsa'),
    ],
  },
];

describe('CategoryHeroCarousel', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('muestra la categoría activa, sus combinaciones por circuito con badge y mantiene el nombre accesible de categoría para E2E', async () => {
    const onSelectCombination = vi.fn();

    render(
      <CategoryHeroCarousel
        groups={groupsFixture}
        onSelectCombination={onSelectCombination}
      />,
    );

    expect(
      screen.getByRole('heading', { name: /carreras disponibles/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Categoria Test' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Circuito Test')).toBeInTheDocument();
    expect(screen.getByText('Spa-Francorchamps')).toBeInTheDocument();
    expect(screen.getByText('COMÚN')).toBeInTheDocument();
    expect(screen.getByText('PREMIUM')).toBeInTheDocument();
    expect(screen.getByText('01')).toBeInTheDocument();

    // Contrato E2E: cada botón de combinación incluye el nombre de la categoría
    const categoryButtons = screen.getAllByRole('button', {
      name: /Categoria Test/i,
    });
    expect(categoryButtons).toHaveLength(2);
    await userEvent.click(categoryButtons[0]);

    expect(onSelectCombination).toHaveBeenCalledTimes(1);
    expect(onSelectCombination).toHaveBeenCalledWith(
      groupsFixture[0].combinations[0],
    );
  });

  it('avanza y retrocede manualmente con botones, teclado y click en tarjeta en cola y resetea el slider 3D al cambiar de categoría', async () => {
    render(
      <CategoryHeroCarousel
        groups={groupsFixture}
        onSelectCombination={vi.fn()}
      />,
    );

    // Avanzar combinación dentro de Categoria Test a 2 / 2: el fondo de la categoría no cambia
    const initialBgSrc = screen
      .getByRole('img', { name: 'Categoria Test' })
      .getAttribute('src');
    await userEvent.click(
      screen.getByRole('button', { name: 'Siguiente combinación' }),
    );
    expect(screen.getByText('2 / 2')).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: 'Categoria Test' }),
    ).toHaveAttribute('src', initialBgSrc);

    await userEvent.click(
      screen.getByRole('button', { name: 'Siguiente categoría' }),
    );
    expect(
      screen.getByRole('heading', { name: 'Fórmula 3' }),
    ).toBeInTheDocument();
    expect(screen.getByText('02')).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: 'Fórmula 3' }),
    ).toHaveAttribute('src', expect.stringContaining('monza'));

    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(
      screen.getByRole('heading', { name: 'Turismo Carretera' }),
    ).toBeInTheDocument();
    expect(screen.getByText('03')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(
      screen.getByRole('heading', { name: 'Fórmula 3' }),
    ).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole('button', { name: 'Categoría anterior' }),
    );
    expect(
      screen.getByRole('heading', { name: 'Categoria Test' }),
    ).toBeInTheDocument();
    // Al volver a Categoria Test, el slider 3D se reseteó a 1 / 2
    expect(screen.getByText('1 / 2')).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole('button', { name: 'Ver categoría Turismo Carretera' }),
    );
    expect(
      screen.getByRole('heading', { name: 'Turismo Carretera' }),
    ).toBeInTheDocument();
  });

  it('con una sola categoría oculta los controles de navegación y tarjetas en cola', () => {
    render(
      <CategoryHeroCarousel
        groups={[groupsFixture[0]]}
        onSelectCombination={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'Categoria Test' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Siguiente categoría' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Categoría anterior' }),
    ).not.toBeInTheDocument();
  });

  it('con 0 categorías muestra estado vacío y conserva el heading Carreras Disponibles', () => {
    render(
      <CategoryHeroCarousel
        groups={[]}
        onSelectCombination={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('heading', { name: /carreras disponibles/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('No hay combinaciones vigentes.'),
    ).toBeInTheDocument();
  });

  it('la tarjetita en cola muestra la misma foto de circuito que el fondo grande al entrar a esa categoría', async () => {
    const groupsWithFallbackIds: CategoryGroup[] = [
      {
        key: 'category-1',
        id: 1,
        denomination: 'Gran Turismo',
        abbreviation: 'GT3',
        description: '',
        simulators: ['Assetto Corsa'],
        circuits: ['Spa-Francorchamps'],
        combinations: [
          makeCombination(101, 'Spa-Francorchamps', 'common', 'Assetto Corsa'),
        ],
      },
      {
        key: 'category-3',
        id: 3, // impar -> antes resolvía spa por category.id
        denomination: 'Fórmula 3',
        abbreviation: 'F3',
        description: '',
        simulators: ['iRacing'],
        circuits: ['Circuito Sin Match'],
        combinations: [
          // circuit.id = 202 * 100 (par) -> debe coincidir entre tarjetita y fondo grande
          makeCombination(202, 'Circuito Sin Match', 'common', 'iRacing'),
        ],
      },
    ];

    render(
      <CategoryHeroCarousel
        groups={groupsWithFallbackIds}
        onSelectCombination={vi.fn()}
      />,
    );

    const queuedCardButton = screen.getByRole('button', {
      name: 'Ver categoría Fórmula 3',
    });
    const queuedCardSrc = queuedCardButton
      .querySelector('img')
      ?.getAttribute('src');

    await userEvent.click(queuedCardButton);

    const activeBgSrc = screen
      .getByRole('img', { name: 'Fórmula 3' })
      .getAttribute('src');

    expect(queuedCardSrc).toBeTruthy();
    expect(queuedCardSrc).toBe(activeBgSrc);
  });

  it('muestra el botón Volver a simuladores cuando se pasa onBackToSimulators', async () => {
    const onBackToSimulators = vi.fn();

    render(
      <CategoryHeroCarousel
        groups={groupsFixture}
        simulatorName="Assetto Corsa"
        onBackToSimulators={onBackToSimulators}
        onSelectCombination={vi.fn()}
      />,
    );

    const backButton = screen.getByRole('button', {
      name: 'Volver a simuladores',
    });
    expect(backButton).toHaveTextContent('Assetto Corsa');

    await userEvent.click(backButton);
    expect(onBackToSimulators).toHaveBeenCalledTimes(1);
  });
});
