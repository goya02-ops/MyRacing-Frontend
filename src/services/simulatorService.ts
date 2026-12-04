import { fetchOne } from './apiService.ts';
import { Simulator } from '../types/entities.ts';
import type { CategoryVersion, CircuitVersion } from '../types/entities.ts';

export interface SimulatorWithVersions {
  categoryVersions: CategoryVersion[];
  circuitVersions: CircuitVersion[];
}

export async function fetchSimulatorWithVersions(
  id: number,
): Promise<SimulatorWithVersions> {
  const query = new Simulator();
  query.id = id;

  const simulator = await fetchOne(Simulator, query);

  return {
    categoryVersions: Array.isArray(simulator.categories)
      ? simulator.categories
      : [],
    circuitVersions: Array.isArray(simulator.circuits)
      ? simulator.circuits
      : [],
  };
}
