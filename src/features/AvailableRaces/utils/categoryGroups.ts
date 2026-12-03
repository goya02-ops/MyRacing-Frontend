import { Combination } from '../../../types/entities';
import {
  getCategoryName,
  getCircuitName,
  getSimulatorName,
} from '../../../utils/combination/getters';

export interface CategoryGroup {
  key: string;
  id?: number;
  denomination: string;
  abbreviation: string;
  description: string;
  combinations: Combination[];
  simulators: string[];
  circuits: string[];
}

/**
 * Agrupa combinaciones vigentes por categoría preservando el orden de aparición.
 */
export function groupCombinationsByCategory(
  combinations: Combination[],
): CategoryGroup[] {
  const groupsMap = new Map<string, CategoryGroup>();

  for (const combination of combinations) {
    const category = combination.categoryVersion?.category;
    const denomination = getCategoryName(combination);
    const key =
      category?.id !== undefined
        ? `category-${category.id}`
        : `category-name-${denomination.toLowerCase()}`;
    const simulatorName = getSimulatorName(combination);
    const circuitName = getCircuitName(combination);

    const existing = groupsMap.get(key);
    if (existing) {
      existing.combinations.push(combination);
      if (!existing.simulators.includes(simulatorName)) {
        existing.simulators.push(simulatorName);
      }
      if (!existing.circuits.includes(circuitName)) {
        existing.circuits.push(circuitName);
      }
      if (!existing.abbreviation && category?.abbreviation?.trim()) {
        existing.abbreviation = category.abbreviation.trim();
      }
      if (!existing.description && category?.description?.trim()) {
        existing.description = category.description.trim();
      }
      continue;
    }

    groupsMap.set(key, {
      key,
      id: category?.id,
      denomination,
      abbreviation: category?.abbreviation?.trim() ?? '',
      description: category?.description?.trim() ?? '',
      combinations: [combination],
      simulators: [simulatorName],
      circuits: [circuitName],
    });
  }

  return Array.from(groupsMap.values());
}
