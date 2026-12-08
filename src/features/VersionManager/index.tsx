import Button from '@mui/material/Button';
import { VersionHeader } from './components/VersionHeader';
import { VersionFormRenderer } from './components/VersionFormRenderer';
import { VersionList } from './components/VersionList';
import { useVersionManagerLogic } from './hooks/useVersionManagerLogic';
import { useVersionDependencies } from '../SimulatorAdmin/hooks/useVersionDependencies';
import { useSimulatorAdminContext } from '../../context/SimulatorAdminContext.tsx';
import Spinner from '../../components/Spinner';
import { AdminErrorState } from '../AdminDashboard/components/AdminErrorState';
import { ADMIN_SUB_SURFACE_CLASS } from '../AdminDashboard/components/adminTableStyles';

export default function VersionManager() {
  const { activeManager, handleCloseManager } = useSimulatorAdminContext();

  const { categories, circuits, loadingDependencies } =
    useVersionDependencies(activeManager);

  const hookProps = useVersionManagerLogic(activeManager);

  if (!activeManager.simulator) return null;

  return (
    <div className={`space-y-4 p-4 sm:p-5 ${ADMIN_SUB_SURFACE_CLASS}`}>
      <VersionHeader
        title={hookProps.title}
        simulatorName={activeManager.simulator.name}
        onNewVersion={hookProps.handleNewVersion}
      />

      {loadingDependencies ? (
        <div className="flex justify-center p-4">
          <Spinner>Cargando dependencias...</Spinner>
        </div>
      ) : (
        <VersionFormRenderer
          editingVersion={hookProps.editingVersion}
          isCreatingVersion={hookProps.isCreatingVersion}
          isCategory={hookProps.isCategory}
          categories={categories}
          circuits={circuits}
          onSaveCategoryVersion={hookProps.onSaveCategoryVersion}
          onSaveCircuitVersion={hookProps.onSaveCircuitVersion}
          handleCancelVersion={hookProps.handleCancelVersion}
          isSaving={hookProps.isSaving}
        />
      )}

      {hookProps.loading && (
        <div className="flex justify-center p-4">
          <Spinner>Cargando versiones...</Spinner>
        </div>
      )}

      {!hookProps.loading && hookProps.isError && (
        <AdminErrorState
          message="No se pudieron cargar las versiones"
          onRetry={hookProps.retryVersions}
        />
      )}

      {!hookProps.loading && !hookProps.isError && (
        <VersionList
          isCategory={hookProps.isCategory}
          versions={
            hookProps.isCategory
              ? hookProps.categoryVersions
              : hookProps.circuitVersions
          }
          editingVersion={hookProps.editingVersion}
          isCreatingVersion={hookProps.isCreatingVersion}
          handleEditVersion={hookProps.handleEditVersion}
          handleCancelVersion={hookProps.handleCancelVersion}
        />
      )}

      <div className="flex justify-end border-t border-[#1F1D1A] pt-3">
        <Button size="small" variant="outlined" onClick={handleCloseManager}>
          Cerrar
        </Button>
      </div>
    </div>
  );
}
