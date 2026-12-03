import { describe, expect, it } from 'vitest';
import type { Combination, Simulator } from '../../../types/entities';
import { buildSimulatorGroups } from './simulatorGroups';

function makeCombination(
  id: number,
  simulatorId: number,
  categoryId: number,
  categoryName: string,
): Combination {
  return {
    id,
    categoryVersion: {
      id: id * 10,
      status: 'active',
      simulator: { id: simulatorId, name: `Sim ${simulatorId}`, status: 'active' },
      category: {
        id: categoryId,
        denomination: categoryName,
        abbreviation: categoryName,
        description: '',
      },
    },
  } as Combination;
}

describe('buildSimulatorGroups', () => {
  it('calcula categorías únicas y combinaciones activas por simulador', () => {
    const simulators: Simulator[] = [
      { id: 1, name: 'Assetto Corsa', status: 'active' },
      { id: 2, name: 'iRacing', status: 'active' },
    ];
    const combinations: Combination[] = [
      makeCombination(1, 1, 10, 'GT3'),
      makeCombination(2, 1, 10, 'GT3'),
      makeCombination(3, 1, 11, 'TC'),
      makeCombination(4, 2, 12, 'F3'),
    ];

    const groups = buildSimulatorGroups(simulators, combinations);

    expect(groups).toEqual([
      { simulator: simulators[0], categoriesCount: 2, combinationsCount: 3 },
      { simulator: simulators[1], categoriesCount: 1, combinationsCount: 1 },
    ]);
  });
});
