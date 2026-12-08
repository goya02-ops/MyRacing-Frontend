import { useState, useCallback } from 'react';
import { useEntityInfiniteQuery } from '../../../hooks/useEntityInfiniteQuery.ts';
import { useEntityMutation } from '../../../hooks/useEntityMutation.ts';
import { Combination } from '../../../types/entities.ts';
import { toast } from '../../../components/ui/useToast.ts';

interface CombinationWithId extends Combination {
  id?: number;
}

export function useCombinationAdmin() {
  const {
    list: rawList,
    total,
    isLoading: loadingCombinations,
    isError,
    error,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    refetch,
  } = useEntityInfiniteQuery(Combination);

  const { saveEntity: mutateSave, isSaving } = useEntityMutation(Combination);

  const [editing, setEditing] = useState<CombinationWithId | null>(null);

  const list = rawList as CombinationWithId[];

  const loadMore = useCallback(() => {
    void fetchNextPage();
  }, [fetchNextPage]);

  const retry = useCallback(() => {
    void refetch();
  }, [refetch]);

  const handleSave = useCallback(async (combination: CombinationWithId): Promise<boolean> => {
    try {
      await mutateSave(combination);
      setEditing(null);
      return true;
    } catch (error) {
      console.error('Mutation error:', error);
      toast({
        variant: 'error',
        title: 'Error al guardar',
        description:
          error instanceof Error
            ? error.message
            : 'No se pudo guardar la combinación.',
      });
      return false;
    }
  }, [mutateSave]);

  const handleCancel = useCallback(() => {
    setEditing(null);
  }, []);

  const handleNew = useCallback(() => {
    setEditing(new Combination() as CombinationWithId);
  }, []);

  const handleEdit = useCallback((combination: CombinationWithId) => {
    setEditing({ ...combination });
  }, []);

  return {
    list,
    total,
    editing,
    setEditing,
    loading: loadingCombinations,
    isSaving,
    isError,
    error,
    refetch: retry,
    hasNextPage,
    isFetchingNextPage,
    loadMore,
    handleSave,
    handleCancel,
    handleNew,
    handleEdit,
  };
}
