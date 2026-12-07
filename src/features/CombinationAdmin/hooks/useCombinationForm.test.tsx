import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderHook, act, cleanup, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { useCombinationForm } from './useCombinationForm';
import {
  combinationFixture,
  simulatorFixture,
} from '../../../test/fixtures/combinationAdmin';
import { fetchSimulatorWithVersions } from '../../../services/simulatorService';
import type { SimulatorWithVersions } from '../../../services/simulatorService';

vi.mock('../../../services/simulatorService.ts', () => ({
  fetchSimulatorWithVersions: vi.fn(),
}));

const mockFetchSimulatorWithVersions = vi.mocked(fetchSimulatorWithVersions);

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('useCombinationForm', () => {
  afterEach(() => {
    cleanup();
    mockFetchSimulatorWithVersions.mockReset();
  });

  it('normaliza los ids de versión del objeto inicial', () => {
    const { result } = renderHook(
      () => useCombinationForm({ initial: combinationFixture() }),
      { wrapper },
    );

    expect(result.current.form.categoryVersion).toBe(10);
    expect(result.current.form.circuitVersion).toBe(20);
  });

  it('al cambiar el simulador limpia las versiones seleccionadas', () => {
    const { result } = renderHook(
      () => useCombinationForm({ initial: combinationFixture() }),
      { wrapper },
    );

    act(() => {
      result.current.handleSimulatorChange('2');
    });

    expect(result.current.selectedSimulator).toBe(2);
    expect(result.current.form.categoryVersion).toBeUndefined();
    expect(result.current.form.circuitVersion).toBeUndefined();
  });

  it('handleSelectChange convierte a número salvo para userType', () => {
    const { result } = renderHook(
      () => useCombinationForm({ initial: combinationFixture() }),
      { wrapper },
    );

    act(() => {
      result.current.handleSelectChange('lapsNumber', '25');
    });
    expect(result.current.form.lapsNumber).toBe(25);

    act(() => {
      result.current.handleSelectChange('userType', 'premium');
    });
    expect(result.current.form.userType).toBe('premium');
  });

  it('handleInputChange convierte los inputs numéricos a number', () => {
    const { result } = renderHook(
      () => useCombinationForm({ initial: combinationFixture() }),
      { wrapper },
    );

    act(() => {
      result.current.handleInputChange({
        target: { name: 'raceIntervalMinutes', value: '45', type: 'number' },
      } as unknown as React.ChangeEvent<HTMLInputElement>);
    });

    expect(result.current.form.raceIntervalMinutes).toBe(45);
  });

  it('carga las versiones del simulador elegido', async () => {
    const versions: SimulatorWithVersions = {
      categoryVersions: [
        {
          id: 11,
          status: 'Activa',
          category: { denomination: 'TC', abbreviation: 'TC', description: '' },
        },
      ],
      circuitVersions: [
        {
          id: 21,
          status: 'Activa',
          simulator: simulatorFixture(2, 'iRacing'),
          circuit: { denomination: 'Oval', abbreviation: 'OVL', description: '' },
        },
      ],
    };
    mockFetchSimulatorWithVersions.mockResolvedValue(versions);

    const { result } = renderHook(
      () => useCombinationForm({ initial: combinationFixture() }),
      { wrapper },
    );

    act(() => {
      result.current.handleSimulatorChange('2');
    });

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(mockFetchSimulatorWithVersions).toHaveBeenCalledWith(2);
    expect(result.current.categoryVersions).toHaveLength(1);
    expect(result.current.circuitVersions).toHaveLength(1);
  });
});
