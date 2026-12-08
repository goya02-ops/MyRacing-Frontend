import { useInfiniteQuery } from '@tanstack/react-query';
import { fetchEntityPage } from '../services/apiService';
import { createEntityInfiniteKey } from '../utils/queryKeys';
import type { Constructor } from '../types/entityMeta';

export const DEFAULT_ENTITY_PAGE_SIZE = 20;

interface UseEntityInfiniteQueryOptions {
  pageSize?: number;
}

export function useEntityInfiniteQuery<T>(
  cls: Constructor<T>,
  { pageSize = DEFAULT_ENTITY_PAGE_SIZE }: UseEntityInfiniteQueryOptions = {},
) {
  const query = useInfiniteQuery({
    queryKey: createEntityInfiniteKey(cls, pageSize),
    queryFn: ({ pageParam }) =>
      fetchEntityPage(cls, { limit: pageSize, offset: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      const nextOffset = lastPage.offset + lastPage.data.length;
      return lastPage.data.length > 0 && nextOffset < lastPage.total
        ? nextOffset
        : undefined;
    },
  });

  const pages = query.data?.pages ?? [];
  const list = pages.flatMap((page) => page.data);
  const total = pages.length > 0 ? pages[pages.length - 1].total : 0;

  return {
    list,
    total,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    hasNextPage: query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    fetchNextPage: query.fetchNextPage,
    refetch: query.refetch,
  };
}
