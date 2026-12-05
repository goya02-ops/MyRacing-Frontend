import { useCallback, useMemo } from 'react';
import { useEntityInfiniteQuery } from '../../../hooks/useEntityInfiniteQuery.ts';
import { User } from '../../../types/entities';

interface UserAdminData {
  list: User[];
  loading: boolean;
  total: number;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  loadMore: () => void;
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
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useEntityInfiniteQuery(User);

  const list = useMemo(
    () => users.filter((user) => user.type !== 'admin'),
    [users],
  );

  const loadMore = useCallback(() => {
    void fetchNextPage();
  }, [fetchNextPage]);

  return {
    list,
    loading,
    total,
    hasNextPage,
    isFetchingNextPage,
    loadMore,
  };
}
