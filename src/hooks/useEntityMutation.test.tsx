import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEntityMutation } from './useEntityMutation';
import { saveEntity } from '../services/apiService';
import { createEntityKey } from '../utils/queryKeys';
import { Circuit } from '../types/entities';

vi.mock('../services/apiService', () => ({
  saveEntity: vi.fn(),
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );

  return { queryClient, wrapper };
}

describe('useEntityMutation', () => {
  const saveEntityMock = vi.mocked(saveEntity);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('guarda la entidad e invalida la queryKey de la entidad en onSuccess', async () => {
    const circuitToSave: Circuit = {
      denomination: 'Monza',
      abbreviation: 'MNZ',
      description: 'Autodromo Nacional de Monza',
    };
    const savedCircuit: Circuit = { id: 1, ...circuitToSave };

    saveEntityMock.mockResolvedValueOnce(savedCircuit);

    const { queryClient, wrapper } = createWrapper();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    const { result } = renderHook(() => useEntityMutation(Circuit), { wrapper });

    expect(result.current.isSaving).toBe(false);

    let saveResult: Circuit | undefined;
    await act(async () => {
      saveResult = await result.current.saveEntity(circuitToSave);
    });

    expect(saveEntityMock).toHaveBeenCalledTimes(1);
    expect(saveEntityMock).toHaveBeenCalledWith(Circuit, circuitToSave);
    expect(saveResult).toEqual(savedCircuit);

    expect(invalidateQueriesSpy).toHaveBeenCalledTimes(1);
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: createEntityKey(Circuit),
    });
  });

  it('propaga el error y no invalida queries si el guardado falla', async () => {
    const error = new Error('Error al guardar entidad');
    saveEntityMock.mockRejectedValueOnce(error);

    const { queryClient, wrapper } = createWrapper();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    const { result } = renderHook(() => useEntityMutation(Circuit), { wrapper });

    await act(async () => {
      await expect(
        result.current.saveEntity({
          denomination: 'Invalido',
          abbreviation: 'INV',
          description: '',
        }),
      ).rejects.toThrow('Error al guardar entidad');
    });

    expect(invalidateQueriesSpy).not.toHaveBeenCalled();
  });
});
