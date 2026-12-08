import { useCallback } from 'react';
import { useEntityQuery } from '../../../hooks/useEntityQuery.ts';
import { Simulator, Category, Circuit } from '../../../types/entities.ts';
import { getEntityStatusDisplay } from '../../AdminDashboard/utils/statusDisplay';

export function useCombinationDependencies() {
  const {
    list: allSimulators,
    isLoading: isLoadingSims,
    isError: isErrorSims,
    refetch: refetchSims,
  } = useEntityQuery(Simulator as any);

  const simulators = (allSimulators as Simulator[]).filter(
    (s: Simulator) => getEntityStatusDisplay(s.status).variant === 'success'
  );

  const {
    list: categories,
    isLoading: isLoadingCats,
    isError: isErrorCats,
    refetch: refetchCats,
  } = useEntityQuery(Category as any);

  const {
    list: circuits,
    isLoading: isLoadingCircs,
    isError: isErrorCircs,
    refetch: refetchCircs,
  } = useEntityQuery(Circuit as any);

  const loadingDependencies = isLoadingSims || isLoadingCats || isLoadingCircs;
  const isErrorDependencies = isErrorSims || isErrorCats || isErrorCircs;

  const retryDependencies = useCallback(() => {
    void refetchSims();
    void refetchCats();
    void refetchCircs();
  }, [refetchSims, refetchCats, refetchCircs]);

  return {
    simulators,
    categories: categories as Category[],
    circuits: circuits as Circuit[],
    loadingDependencies,
    isErrorDependencies,
    retryDependencies,
  };
}
