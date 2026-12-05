import type { ReactNode } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { useUserAdminData } from './useUserAdminData';
import { fetchEntityPage } from '../../../services/apiService';
import { User } from '../../../types/entities';

vi.mock('../../../services/apiService', () => ({
  fetchEntityPage: vi.fn(),
}));

const mockFetchEntityPage = vi.mocked(fetchEntityPage);

const user = (id: number, type: User['type']): User => ({
  id,
  userName: `user${id}`,
  realName: `User ${id}`,
  email: `user${id}@myracing.test`,
  type,
});

let queryClient: QueryClient;

function wrapper({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

describe('useUserAdminData', () => {
  beforeEach(() => {
    mockFetchEntityPage.mockReset();
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
  });

  it('filtra admins de la página cargada y expone el total del servidor', async () => {
    mockFetchEntityPage.mockResolvedValue({
      data: [user(1, 'common'), user(2, 'admin'), user(3, 'premium')],
      total: 3,
      limit: 20,
      offset: 0,
    });

    const { result } = renderHook(() => useUserAdminData(), { wrapper });

    await waitFor(() => expect(result.current.list).toHaveLength(2));

    expect(result.current.list.map((item) => item.type)).toEqual([
      'common',
      'premium',
    ]);
    expect(result.current.total).toBe(3);
    expect(result.current.hasNextPage).toBe(false);
  });

  it('loadMore trae la siguiente página y la concatena sin admins', async () => {
    mockFetchEntityPage
      .mockResolvedValueOnce({
        data: [user(1, 'common'), user(2, 'admin')],
        total: 3,
        limit: 20,
        offset: 0,
      })
      .mockResolvedValueOnce({
        data: [user(3, 'premium')],
        total: 3,
        limit: 20,
        offset: 2,
      });

    const { result } = renderHook(() => useUserAdminData(), { wrapper });

    await waitFor(() =>
      expect(result.current.list).toEqual([user(1, 'common')]),
    );
    expect(result.current.hasNextPage).toBe(true);

    act(() => {
      result.current.loadMore();
    });

    await waitFor(() =>
      expect(result.current.list).toEqual([
        user(1, 'common'),
        user(3, 'premium'),
      ]),
    );
    expect(result.current.hasNextPage).toBe(false);
  });
});
