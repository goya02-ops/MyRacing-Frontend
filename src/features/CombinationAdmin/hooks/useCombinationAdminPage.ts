import { useState, useCallback } from 'react';
import { Combination } from '../../../types/entities.ts';
import { fetchAllEntityPages } from '../../../services/apiService.ts';
import { useCombinationAdmin } from './useCombinationAdmin.ts';
import { useCombinationFilters } from './useCombinationFilters.ts';
import { useScrollToElement } from '../../../hooks/useScrollToElement.ts';
import { isDuplicateCombination } from '../../../utils/combination/duplicate.ts';
import { normalizeCombination } from '../../../utils/combination/normalize.ts';
import { toast } from '../../../components/ui/useToast.ts';

export function useCombinationAdminPage() {
  // Hook CRUD
  const crud = useCombinationAdmin();
  const {
    list,
    total,
    loading: loadingCombinations,
    isSaving,
    isError,
    error,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    loadMore,
    handleSave: genericHandleSave,
    handleCancel: genericHandleCancel,
    handleNew: genericHandleNew,
    handleEdit: genericHandleEdit,
  } = crud;

  // Hook  Filtros
  const filters = useCombinationFilters(list);
  const { filteredList } = filters;

  // Estado de UI local (de la página)
  const [isCreating, setIsCreating] = useState(false);
  const [filtersVisible, setFiltersVisible] = useState(false);

  // Hook de Efecto de UI (scroll)
  const formContainerRef = useScrollToElement<HTMLDivElement>(crud.editing);

  // Handlers
  const handleSave = useCallback(
    async (combination: Combination) => {
      const normalized = normalizeCombination(combination);

      // La lista visible está paginada; el chequeo de duplicados necesita el
      // conjunto completo. Si falla la verificación, cae a lo ya cargado.
      let candidates = list;
      try {
        candidates = await fetchAllEntityPages(Combination);
      } catch (error) {
        console.error('No se pudo verificar duplicados:', error);
      }

      if (isDuplicateCombination(candidates, normalized)) {
        toast({
          variant: 'warning',
          title: 'Combinación duplicada',
          description: 'Esta combinación ya existe con las mismas fechas.',
        });
        return;
      }
      const saved = await genericHandleSave(normalized);
      if (saved !== false) {
        setIsCreating(false);
      }
    },
    [list, genericHandleSave]
  );

  const handleNewCombination = useCallback(() => {
    genericHandleNew();
    setIsCreating(true);
  }, [genericHandleNew]);

  const handleEditCombination = useCallback(
    (combination: Combination) => {
      genericHandleEdit(combination);
      setIsCreating(false);
    },
    [genericHandleEdit]
  );

  const handleCancel = useCallback(() => {
    genericHandleCancel();
    setIsCreating(false);
  }, [genericHandleCancel]);

  return {
    list,
    filteredList,
    total,
    editing: crud.editing,
    loading: loadingCombinations,
    isSaving,
    isError,
    error,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    loadMore,
    isCreating,
    filtersVisible,
    setFiltersVisible,
    filters,
    formContainerRef,
    handleSave,
    handleNewCombination,
    handleEditCombination,
    handleCancel,
  };
}
