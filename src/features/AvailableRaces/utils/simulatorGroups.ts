import type { Combination, Simulator } from '../../../types/entities';
import { getCategoryName } from '../../../utils/combination/getters';

export interface SimulatorGroup {
  simulator: Simulator;
  categoriesCount: number;
  combinationsCount: number;
}

/**
 * Calcula para cada simulador con carreras activas cuántas categorías y
 * combinaciones vigentes posee.
 */
export function buildSimulatorGroups(
  simulators: Simulator[],
  combinations: Combination[],
): SimulatorGroup[] {
  return simulators.map((simulator) => {
    const simCombinations = combinations.filter(
      (c) => c.categoryVersion?.simulator?.id === simulator.id,
    );
    const categoryKeys = new Set(
      simCombinations.map((c) => {
        const catId = c.categoryVersion?.category?.id;
        return catId !== undefined
          ? `cat-${catId}`
          : `cat-name-${getCategoryName(c).toLowerCase()}`;
      }),
    );

    return {
      simulator,
      categoriesCount: categoryKeys.size,
      combinationsCount: simCombinations.length,
    };
  });
}
