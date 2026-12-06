import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';

import { useAvailableRacesState } from './useAvailableRacesState';
import type { Combination, RaceUser, Simulator } from '../../../types/entities';

const simAcc = { id: 1, name: 'Assetto Corsa', status: 'Activo' } as Simulator;
const simIracing = { id: 2, name: 'iRacing', status: 'Activo' } as Simulator;

const combIracing = {
  id: 15,
  categoryVersion: {
    id: 10,
    simulator: simIracing,
    category: { id: 1, denomination: 'GT3' },
  },
  circuitVersion: { id: 20, circuit: { id: 3, denomination: 'Spa' } },
} as unknown as Combination;

vi.mock('./useCurrentCombinations', () => ({
  useCurrentCombinations: () => ({
    allCombinations: [combIracing],
    simulatorsWithRaces: [simAcc, simIracing],
    isLoadingCombinations: false,
  }),
}));

vi.mock('./useCombinationRaces', () => ({
  useCombinationRaces: () => ({
    racesData: { nextRaces: [], previousRaces: [] },
    isLoadingRaces: false,
  }),
}));

vi.mock('../../../context/UserContext', () => ({
  useUser: () => ({ user: { id: 7, userName: 'piloto' } }),
}));

const mockFetchMyRaceUsers = vi.fn<() => Promise<RaceUser[]>>();
vi.mock('../../../services/raceUserService', () => ({
  fetchMyRaceUsers: () => mockFetchMyRaceUsers(),
}));

function createWrapper(initialEntry = '/') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[initialEntry]}>{children}</MemoryRouter>
      </QueryClientProvider>
    );
  };
}

describe('useAvailableRacesState', () => {
  beforeEach(() => {
    sessionStorage.clear();
    mockFetchMyRaceUsers.mockReset();
    mockFetchMyRaceUsers.mockResolvedValue([
      { id: 1, race: { id: 42 } } as unknown as RaceUser,
    ]);
  });

  afterEach(() => {
    cleanup();
    sessionStorage.clear();
  });

  it('conserva simulador y combinación al recargar leyendo los query params de la URL', async () => {
    const { result } = renderHook(() => useAvailableRacesState(), {
      wrapper: createWrapper('/?simulator=2&combination=15'),
    });

    expect(result.current.selectedSimulator?.id).toBe(2);
    expect(result.current.selectedCombination?.id).toBe(15);

    await waitFor(() => {
      expect(result.current.registeredRaceIds.has(42)).toBe(true);
    });
  });

  it('al volver a la selección de simuladores recuerda lastSimulatorId elegido previamente', () => {
    const { result } = renderHook(() => useAvailableRacesState(), {
      wrapper: createWrapper('/'),
    });

    act(() => {
      result.current.setSelectedSimulator(simAcc);
    });
    expect(result.current.selectedSimulator?.id).toBe(1);
    expect(result.current.lastSimulatorId).toBe(1);

    act(() => {
      result.current.resetSelection();
    });
    expect(result.current.selectedSimulator).toBeNull();
    expect(result.current.selectedCombination).toBeNull();
    expect(result.current.lastSimulatorId).toBe(1);
  });
});
