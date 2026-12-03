import { describe, expect, it } from 'vitest';
import type { Combination } from '../../../types/entities';
import { groupCombinationsByCategory } from './categoryGroups';

function makeCombination(
  overrides: Partial<Combination> & { id: number },
): Combination {
  return {
    dateFrom: '2026-01-01',
    dateTo: '2026-12-31',
    lapsNumber: 10,
    obligatoryStopsQuantity: 1,
    userType: 'common',
    raceIntervalMinutes: 30,
    ...overrides,
  } as Combination;
}

describe('groupCombinationsByCategory', () => {
  it('agrupa combinaciones por id de categoría preservando orden, simuladores y circuitos únicos', () => {
    const c1 = makeCombination({
      id: 1,
      categoryVersion: {
        id: 11,
        status: 'active',
        category: {
          id: 100,
          denomination: 'GT3',
          abbreviation: 'GT3',
          description: 'Autos Gran Turismo 3',
        },
        simulator: { id: 1, name: 'Assetto Corsa', status: 'active' },
      },
      circuitVersion: {
        id: 21,
        status: 'active',
        simulator: { id: 1, name: 'Assetto Corsa', status: 'active' },
        circuit: {
          id: 50,
          denomination: 'Autodromo Nazionale Monza',
          abbreviation: 'MNZ',
          description: '',
        },
      },
    });

    const c2 = makeCombination({
      id: 2,
      categoryVersion: {
        id: 12,
        status: 'active',
        category: {
          id: 101,
          denomination: 'Fórmula 3',
          abbreviation: 'F3',
          description: 'Monoplazas de fórmula',
        },
        simulator: { id: 2, name: 'iRacing', status: 'active' },
      },
      circuitVersion: {
        id: 22,
        status: 'active',
        simulator: { id: 2, name: 'iRacing', status: 'active' },
        circuit: {
          id: 51,
          denomination: 'Spa-Francorchamps',
          abbreviation: 'SPA',
          description: '',
        },
      },
    });

    const c3 = makeCombination({
      id: 3,
      categoryVersion: {
        id: 13,
        status: 'active',
        category: {
          id: 100,
          denomination: 'GT3',
          abbreviation: '',
          description: '',
        },
        simulator: { id: 2, name: 'iRacing', status: 'active' },
      },
      circuitVersion: {
        id: 23,
        status: 'active',
        simulator: { id: 2, name: 'iRacing', status: 'active' },
        circuit: {
          id: 51,
          denomination: 'Spa-Francorchamps',
          abbreviation: 'SPA',
          description: '',
        },
      },
    });

    const c4 = makeCombination({
      id: 4,
      categoryVersion: {
        id: 14,
        status: 'active',
        category: {
          id: 100,
          denomination: 'GT3',
          abbreviation: '',
          description: '',
        },
        simulator: { id: 1, name: 'Assetto Corsa', status: 'active' },
      },
      circuitVersion: {
        id: 24,
        status: 'active',
        simulator: { id: 1, name: 'Assetto Corsa', status: 'active' },
        circuit: {
          id: 50,
          denomination: 'Autodromo Nazionale Monza',
          abbreviation: 'MNZ',
          description: '',
        },
      },
    });

    const groups = groupCombinationsByCategory([c1, c2, c3, c4]);

    expect(groups).toHaveLength(2);
    expect(groups[0]).toMatchObject({
      key: 'category-100',
      id: 100,
      denomination: 'GT3',
      abbreviation: 'GT3',
      description: 'Autos Gran Turismo 3',
      simulators: ['Assetto Corsa', 'iRacing'],
      circuits: ['Autodromo Nazionale Monza', 'Spa-Francorchamps'],
    });
    expect(groups[0].combinations).toEqual([c1, c3, c4]);
    expect(groups[1]).toMatchObject({
      key: 'category-101',
      id: 101,
      denomination: 'Fórmula 3',
      abbreviation: 'F3',
      description: 'Monoplazas de fórmula',
      simulators: ['iRacing'],
      circuits: ['Spa-Francorchamps'],
    });
    expect(groups[1].combinations).toEqual([c2]);
  });

  it('usa Clase N/A cuando falta información de la categoría', () => {
    const c = makeCombination({ id: 99 });

    const groups = groupCombinationsByCategory([c]);

    expect(groups).toHaveLength(1);
    expect(groups[0]).toMatchObject({
      key: 'category-name-clase n/a',
      denomination: 'Clase N/A',
      abbreviation: '',
      description: '',
      simulators: ['Simulador N/A'],
      circuits: ['Pista N/A'],
    });
  });
});
