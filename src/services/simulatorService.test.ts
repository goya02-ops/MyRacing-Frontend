import { describe, it, expect, vi, afterEach } from 'vitest';

import { fetchSimulatorWithVersions } from './simulatorService';
import { fetchOne } from './apiService';
import {
  Simulator,
  type CategoryVersion,
  type CircuitVersion,
} from '../types/entities';

vi.mock('./apiService.ts', () => ({
  fetchOne: vi.fn(),
}));

const mockFetchOne = vi.mocked(fetchOne);

const categoryVersion: CategoryVersion = { id: 11, status: 'Activa' };
const circuitVersion: CircuitVersion = {
  id: 21,
  status: 'Activa',
  simulator: { name: 'iRacing', status: 'Activo' },
  circuit: {
    id: 5,
    denomination: 'Interlagos',
    abbreviation: 'INT',
    description: '',
  },
};

describe('simulatorService', () => {
  afterEach(() => {
    mockFetchOne.mockReset();
  });

  it('devuelve las versiones de categoría y circuito del simulador', async () => {
    const simulator: Simulator = {
      id: 2,
      name: 'iRacing',
      status: 'Activo',
      categories: [categoryVersion],
      circuits: [circuitVersion],
    };
    mockFetchOne.mockResolvedValue(simulator);

    const result = await fetchSimulatorWithVersions(2);

    expect(mockFetchOne).toHaveBeenCalledWith(
      Simulator,
      expect.objectContaining({ id: 2 }),
    );
    expect(result.categoryVersions).toEqual([categoryVersion]);
    expect(result.circuitVersions).toEqual([circuitVersion]);
  });

  it('si el simulador no trae categorías ni circuitos, devuelve listas vacías', async () => {
    const simulator: Simulator = { id: 2, name: 'iRacing', status: 'Activo' };
    mockFetchOne.mockResolvedValue(simulator);

    const result = await fetchSimulatorWithVersions(2);

    expect(result).toEqual({ categoryVersions: [], circuitVersions: [] });
  });
});
