import { useState, useCallback, useMemo } from 'react';
import { useEntityQuery } from '../../../hooks/useEntityQuery.ts';
import { useEntityMutation } from '../../../hooks/useEntityMutation.ts';
import { getRelationId } from '../../../utils/GlobalHandlers';
import { toast } from '../../../components/ui/useToast.ts';
import { CategoryVersion, CircuitVersion } from '../../../types/entities';
import type { ActiveManager } from '../../../context/SimulatorAdminContext.tsx';

export function useVersionManagerLogic(activeManager: ActiveManager) {

  const [editingVersion, setEditingVersion] = useState<
    CategoryVersion | CircuitVersion | null
  >(null);
  

  const isCreatingVersion = !!editingVersion && !editingVersion.id;

  const isCategory = activeManager.type === 'category';
  const simulatorId = activeManager.simulator?.id;
  const title = isCategory ? 'Categorías' : 'Circuitos';

 
  const {
    list: allCategoryVersions,
    isLoading: loadingCategories,
    isError: isErrorCategories,
    refetch: refetchCategories,
  } = useEntityQuery(CategoryVersion as any);
  const {
    list: allCircuitVersions,
    isLoading: loadingCircuits,
    isError: isErrorCircuits,
    refetch: refetchCircuits,
  } = useEntityQuery(CircuitVersion as any);

 
  const categoryVersions = useMemo(() => {
    if (!simulatorId) return [];
    return (allCategoryVersions as any[]).filter(
      (v: any) => getRelationId(v, 'simulator') === simulatorId
    ) as CategoryVersion[];
  }, [allCategoryVersions, simulatorId]);

  const circuitVersions = useMemo(() => {
    if (!simulatorId) return [];
    return (allCircuitVersions as any[]).filter(
      (v: any) => getRelationId(v, 'simulator') === simulatorId
    ) as CircuitVersion[];
  }, [allCircuitVersions, simulatorId]);

  const currentVersions = isCategory ? categoryVersions : circuitVersions;


  const { saveEntity: saveCategory, isSaving: isSavingCategory } =
    useEntityMutation(CategoryVersion as any);
  const { saveEntity: saveCircuit, isSaving: isSavingCircuit } =
    useEntityMutation(CircuitVersion as any);

  const handleNewVersion = useCallback(() => {
    const newVersion = isCategory
      ? new CategoryVersion()
      : new CircuitVersion();
    newVersion.simulator = activeManager.simulator!;
    setEditingVersion(newVersion);

  }, [isCategory, activeManager.simulator]);

  const handleEditVersion = useCallback(
    (version: CategoryVersion | CircuitVersion) => {
      setEditingVersion({ ...version }); // Copiamos para no mutar la caché
    },
    []
  );

  const handleCancelVersion = useCallback(() => {
    setEditingVersion(null);
  }, []);

 
  const isDuplicate = useCallback(
    (version: any, entityType: 'category' | 'circuit') => {
      return currentVersions.some(
        (item: any) =>
          getRelationId(item, entityType) ===
            getRelationId(version, entityType) &&
          getRelationId(item, 'simulator') ===
            getRelationId(version, 'simulator') &&
          item.id !== version.id
      );
    },
    [currentVersions]
  );

  const onSaveCategoryVersion = useCallback(
    async (v: CategoryVersion) => {
      if (isDuplicate(v, 'category')) {
        toast({
          variant: 'warning',
          title: 'Versión duplicada',
          description: 'Ya existe una versión para esa categoría.',
        });
        return;
      }
      try {
        await saveCategory(v);
        handleCancelVersion(); // Cerramos el form al éxito
      } catch (error) {
        console.error('Error saving CategoryVersion:', error);
        toast({
          variant: 'error',
          title: 'Error al guardar',
          description: 'No se pudo guardar la categoría.',
        });
      }
    },
    [saveCategory, handleCancelVersion, isDuplicate]
  );

  const onSaveCircuitVersion = useCallback(
    async (v: CircuitVersion) => {
      if (isDuplicate(v, 'circuit')) {
        toast({
          variant: 'warning',
          title: 'Versión duplicada',
          description: 'Ya existe una versión para ese circuito.',
        });
        return;
      }
      try {
        await saveCircuit(v);
        handleCancelVersion(); // Cerramos el form al éxito
      } catch (error) {
        console.error('Error saving CircuitVersion:', error);
        toast({
          variant: 'error',
          title: 'Error al guardar',
          description: 'No se pudo guardar el circuito.',
        });
      }
    },
    [saveCircuit, handleCancelVersion, isDuplicate]
  );

  
  const retryVersions = useCallback(() => {
    if (isCategory) void refetchCategories();
    else void refetchCircuits();
  }, [isCategory, refetchCategories, refetchCircuits]);

  return {
    categoryVersions,
    circuitVersions,
    editingVersion,
    isCreatingVersion,
    title,
    isCategory,
    loading: loadingCategories || loadingCircuits,
    isError: isCategory ? isErrorCategories : isErrorCircuits,
    retryVersions,
    isSaving: isSavingCategory || isSavingCircuit,
    handleNewVersion,
    handleEditVersion,
    handleCancelVersion,
    onSaveCategoryVersion,
    onSaveCircuitVersion,
  };
}