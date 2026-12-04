import { describe, it, expect, vi, afterEach } from 'vitest';

import { fetchSimulatorWithVersions } from './simulatorService';
import { fetchOne } from './apiService';
import { Simulator } from '../types/entities';

vi.mock('./apiService.ts', () => ({
  fetchOne: vi.fn(),
}));

const mockFetchOne = vi.mocked(fetchOne);

describe('simulatorService', () => {
  afterEach(() => {
    mockFetchOne.mockReset();
  });

  it('devuelve las versiones de categoría y circuito del simulador', async () => {
    mockFetchOne.mockResolvedValue({
      id: 2,
      name: 'iRacing',
      status: 'Activo',
      categories: [{ id: 11 }],
      circuits: [{ id: 21 }],
    } as never);

    const result = await fetchSimulatorWithVersions(2);

    expect(mockFetchOne).toHaveBeenCalledWith(
      Simulator,
      expect.objectContaining({ id: 2 }),
    );
    expect(result.categoryVersions).toEqual([{ id: 11 }]);
    expect(result.circuitVersions).toEqual([{ id: 21 }]);
  });

  it('si el simulador no trae categorías ni circuitos, devuelve listas vacías', async () => {
    mockFetchOne.mockResolvedValue({
      id: 2,
      name: 'iRacing',
      status: 'Activo',
    } as never);

    const result = await fetchSimulatorWithVersions(2);

    expect(result).toEqual({ categoryVersions: [], circuitVersions: [] });
  });
});
