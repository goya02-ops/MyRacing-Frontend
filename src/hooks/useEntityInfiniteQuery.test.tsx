import type { ReactNode } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { useEntityInfiniteQuery } from './useEntityInfiniteQuery';
import { createEntityInfiniteKey, createEntityKey } from '../utils/queryKeys';
import { fetchEntityPage } from '../services/apiService';
import { Simulator } from '../types/entities';

vi.mock('../services/apiService', () => ({
  fetchEntityPage: vi.fn(),
}));

const mockFetchEntityPage = vi.mocked(fetchEntityPage);

const simulator = (id: number): Simulator => ({
  id,
  name: `Simulador ${id}`,
  status: 'Activo',
});

let queryClient: QueryClient;

function wrapper({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

describe('useEntityInfiniteQuery', () => {
  beforeEach(() => {
    mockFetchEntityPage.mockReset();
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
  });

  it('aplana las páginas, calcula hasNextPage y avanza el offset', async () => {
    mockFetchEntityPage
      .mockResolvedValueOnce({
        data: [simulator(1)],
        total: 2,
        limit: 1,
        offset: 0,
      })
      .mockResolvedValueOnce({
        data: [simulator(2)],
        total: 2,
        limit: 1,
        offset: 1,
      });

    const { result } = renderHook(
      () => useEntityInfiniteQuery(Simulator, { pageSize: 1 }),
      { wrapper },
    );

    await waitFor(() =>
      expect(result.current.list).toEqual([simulator(1)]),
    );
    expect(result.current.total).toBe(2);
    expect(result.current.hasNextPage).toBe(true);

    await act(async () => {
      await result.current.fetchNextPage();
    });

    await waitFor(() =>
      expect(result.current.list).toEqual([simulator(1), simulator(2)]),
    );
    expect(result.current.hasNextPage).toBe(false);
    expect(mockFetchEntityPage).toHaveBeenNthCalledWith(1, Simulator, {
      limit: 1,
      offset: 0,
    });
    expect(mockFetchEntityPage).toHaveBeenNthCalledWith(2, Simulator, {
      limit: 1,
      offset: 1,
    });
  });

  it('cachea bajo la key de entidad + infinite + pageSize, no bajo la key plana', async () => {
    mockFetchEntityPage.mockResolvedValue({
      data: [],
      total: 0,
      limit: 20,
      offset: 0,
    });

    const { result } = renderHook(
      () => useEntityInfiniteQuery(Simulator, { pageSize: 20 }),
      { wrapper },
    );

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(
      queryClient.getQueryData(createEntityInfiniteKey(Simulator, 20)),
    ).toBeDefined();
    expect(
      queryClient.getQueryData(createEntityKey(Simulator)),
    ).toBeUndefined();
  });

  it('no pide otra página si la última vino vacía aunque total sea mayor', async () => {
    mockFetchEntityPage.mockResolvedValue({
      data: [],
      total: 5,
      limit: 20,
      offset: 0,
    });

    const { result } = renderHook(
      () => useEntityInfiniteQuery(Simulator, { pageSize: 20 }),
      { wrapper },
    );

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.hasNextPage).toBe(false);
  });
});
