import { useCallback, useMemo } from 'react';
import { useEntityInfiniteQuery } from '../../../hooks/useEntityInfiniteQuery.ts';
import { User } from '../../../types/entities';

interface UserAdminData {
  list: User[];
  loading: boolean;
  isError: boolean;
  error: Error | null;
  total: number;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  loadMore: () => void;
  refetch: () => void;
}

/**
 * El listado de usuarios es solo lectura por ahora (la edición todavía no
 * existe), así que alcanza con la primitiva de datos paginada.
 */
export function useUserAdminData(): UserAdminData {
  const {
    list: users,
    total,
    isLoading: loading,
    isError,
    error,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    refetch,
  } = useEntityInfiniteQuery(User);

  const list = useMemo(
    () => users.filter((user) => user.type !== 'admin'),
    [users],
  );

  const loadMore = useCallback(() => {
    void fetchNextPage();
  }, [fetchNextPage]);

  const retry = useCallback(() => {
    void refetch();
  }, [refetch]);

  return {
    list,
    loading,
    isError,
    error,
    total,
    hasNextPage,
    isFetchingNextPage,
    loadMore,
    refetch: retry,
  };
}
