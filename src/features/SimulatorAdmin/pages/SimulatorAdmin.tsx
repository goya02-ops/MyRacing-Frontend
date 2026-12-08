import { useCallback, useMemo, useState } from 'react';
import { useScrollToElement } from '../../../hooks/useScrollToElement';
import { Simulator } from '../../../types/entities';
import { useEntityCRUD } from '../../../hooks/useEntityCRUD.ts';
import {
  SimulatorAdminProvider,
  type ActiveManager,
  type ActiveManagerType,
} from '../../../context/SimulatorAdminContext.tsx';
import { AdminPanelShell } from '../../AdminDashboard/components/AdminPanelShell';
import { AdminErrorState } from '../../AdminDashboard/components/AdminErrorState';
import { AdminLoadingState } from '../../AdminDashboard/components/AdminLoadingState';
import { AdminHeader } from '../components/AdminHeader';
import { SimulatorFormRenderer } from '../components/SimulatorFormRenderer';
import { SimulatorList } from '../components/SimulatorList';

export default function SimulatorAdmin() {
  const [activeManager, setActiveManager] = useState<ActiveManager>({
    type: null,
    simulator: null,
  });

  const {
    list: simulators,
    loading: loadingSimulators,
    isError,
    error,
    refetch,
    editing: editingSimulator,
    isCreating: isCreatingSimulator,
    isSaving,
    handleNew: handleNewSimulator,
    handleEdit: handleEditSimulator,
    handleCancel: handleCancelSimulator,
    handleSave: handleSaveSimulator,
  } = useEntityCRUD(Simulator);

  const formContainerRef = useScrollToElement<HTMLDivElement>(editingSimulator);

  const handleToggleManager = useCallback(
    (simulator: Simulator, type: ActiveManagerType) => {
      if (editingSimulator) handleCancelSimulator();

      setActiveManager((prev) => {
        if (prev.simulator?.id === simulator.id && prev.type === type) {
          return { type: null, simulator: null };
        }
        return { type, simulator };
      });
    },
    [editingSimulator, handleCancelSimulator]
  );

  const handleCloseManager = useCallback(() => {
    setActiveManager({ type: null, simulator: null });
  }, []);

  const contextValue = useMemo(
    () => ({
      simulators,
      editingSimulator,
      isCreatingSimulator,
      activeManager,
      handleEditSimulator,
      handleCancelSimulator,
      handleToggleManager,
      handleCloseManager,
    }),
    [
      simulators,
      editingSimulator,
      isCreatingSimulator,
      activeManager,
      handleEditSimulator,
      handleCancelSimulator,
      handleToggleManager,
      handleCloseManager,
    ]
  );

  if (loadingSimulators) {
    return <AdminLoadingState message="Cargando simuladores..." />;
  }

  if (isError) {
    return (
      <AdminPanelShell>
        <AdminErrorState
          message="No se pudieron cargar los simuladores"
          detail={error?.message}
          onRetry={refetch}
        />
      </AdminPanelShell>
    );
  }

  return (
    <SimulatorAdminProvider value={contextValue}>
      <AdminPanelShell className="space-y-6">
        <AdminHeader
          listLength={simulators.length}
          onNew={handleNewSimulator}
        />
        <SimulatorFormRenderer
          formRef={formContainerRef}
          editingSimulator={editingSimulator}
          isCreatingSimulator={isCreatingSimulator}
          onCancel={handleCancelSimulator}
          onSave={handleSaveSimulator}
          isSaving={isSaving}
        />
        <SimulatorList />
      </AdminPanelShell>
    </SimulatorAdminProvider>
  );
}
