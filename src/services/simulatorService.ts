import { fetchOne } from './apiService';
import { Simulator } from '../types/entities';

// Detalle del simulador con sus versiones de categoría y circuito.
// Único punto de entrada para que los hooks no llamen a fetchOne directo.
export async function fetchSimulatorWithVersions(simulatorId: number) {
  const simulator = (await fetchOne(Simulator as any, {
    id: simulatorId,
  })) as Simulator;

  const categoryVersions = Array.isArray(simulator.categories)
    ? simulator.categories
    : [];
  const circuitVersions = Array.isArray(simulator.circuits)
    ? simulator.circuits
    : [];

  return { categoryVersions, circuitVersions };
}
