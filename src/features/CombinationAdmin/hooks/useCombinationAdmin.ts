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
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useEntityInfiniteQuery(Combination);

  const { saveEntity: mutateSave, isSaving } = useEntityMutation(Combination);

  const [editing, setEditing] = useState<CombinationWithId | null>(null);

  const list = rawList as CombinationWithId[];

  const loadMore = useCallback(() => {
    void fetchNextPage();
  }, [fetchNextPage]);

  const handleSave = useCallback(async (combination: CombinationWithId) => {
    try {
      await mutateSave(combination);
      setEditing(null);
    } catch (error) {
      console.error('Mutation error:', error);
      toast({
        variant: 'error',
        title: 'Error al guardar',
        description: 'No se pudo guardar la combinación.',
      });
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
    loading: loadingCombinations || isSaving,
    hasNextPage,
    isFetchingNextPage,
    loadMore,
    handleSave,
    handleCancel,
    handleNew,
    handleEdit,
  };
}
