import { useQuery } from '@tanstack/react-query';
import { fetchEntities } from '../services/apiService';
import { createEntityKey } from '../utils/queryKeys';
import type { Constructor } from '../types/entityMeta';

export function useEntityQuery<T>(cls: Constructor<T>) {
  const queryKey = createEntityKey(cls);

  const {
    data: list = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<T[], Error>({
    queryKey: queryKey,
    queryFn: () => fetchEntities(cls),
  });

  return { list, isLoading, isError, error, refetch };
}
