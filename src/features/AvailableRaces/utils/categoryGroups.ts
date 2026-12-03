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

function appendUnique(list: string[], value: string) {
  if (!list.includes(value)) {
    list.push(value);
  }
}

function mergeCombinationIntoGroup(
  group: CategoryGroup,
  combination: Combination,
) {
  const category = combination.categoryVersion?.category;
  group.combinations.push(combination);
  appendUnique(group.simulators, getSimulatorName(combination));
  appendUnique(group.circuits, getCircuitName(combination));

  const abbr = category?.abbreviation?.trim();
  if (!group.abbreviation && abbr) {
    group.abbreviation = abbr;
  }

  const desc = category?.description?.trim();
  if (!group.description && desc) {
    group.description = desc;
  }
}

function createCategoryGroup(
  key: string,
  denomination: string,
  combination: Combination,
): CategoryGroup {
  const category = combination.categoryVersion?.category;
  return {
    key,
    id: category?.id,
    denomination,
    abbreviation: category?.abbreviation?.trim() ?? '',
    description: category?.description?.trim() ?? '',
    combinations: [combination],
    simulators: [getSimulatorName(combination)],
    circuits: [getCircuitName(combination)],
  };
}

/**
 * Agrupa combinaciones vigentes por categoría preservando el orden de aparición.
 */
export function groupCombinationsByCategory(
  combinations: Combination[],
): CategoryGroup[] {
  const groupsMap = new Map<string, CategoryGroup>();

  for (const combination of combinations) {
    const categoryId = combination.categoryVersion?.category?.id;
    const denomination = getCategoryName(combination);
    const key =
      categoryId !== undefined
        ? `category-${categoryId}`
        : `category-name-${denomination.toLowerCase()}`;

    const existing = groupsMap.get(key);
    if (existing) {
      mergeCombinationIntoGroup(existing, combination);
    } else {
      groupsMap.set(key, createCategoryGroup(key, denomination, combination));
    }
  }

  return Array.from(groupsMap.values());
}
