import { lazy, Suspense, useMemo } from 'react';
import Button from '@mui/material/Button';
import MuiTable from '@mui/material/Table';
import MuiTableBody from '@mui/material/TableBody';
import MuiTableCell from '@mui/material/TableCell';
import MuiTableContainer from '@mui/material/TableContainer';
import MuiTableHead from '@mui/material/TableHead';
import MuiTableRow from '@mui/material/TableRow';
import { RiAddLine, RiFilter3Line, RiShuffleLine } from '@remixicon/react';
import { useCombinationDependencies } from '../hooks/useCombinationDependencies.ts';
import { useCombinationAdminPage } from '../hooks/useCombinationAdminPage.ts';
import {
  CombinationAdminProvider,
  type CombinationAdminContextType,
} from '../../../context/CombinationAdminContext.tsx';
import Spinner from '../../../components/Spinner.tsx';
import { AdminPanelShell } from '../../AdminDashboard/components/AdminPanelShell';
import { AdminSectionHeader } from '../../AdminDashboard/components/AdminSectionHeader';
import { AdminFormBox } from '../../AdminDashboard/components/AdminFormBox';
import { AdminEmptyState } from '../../AdminDashboard/components/AdminEmptyState';
import { AdminErrorState } from '../../AdminDashboard/components/AdminErrorState';
import { AdminLoadingState } from '../../AdminDashboard/components/AdminLoadingState';
import { AdminPagination } from '../../AdminDashboard/components/AdminPagination';
import { useAdminPagination } from '../../AdminDashboard/hooks/useAdminPagination';
import {
  ADMIN_TABLE_CONTAINER_CLASS,
  ADMIN_TABLE_HEAD_CELL_CLASS,
} from '../../AdminDashboard/components/adminTableStyles';
import CombinationFilterPanel from '../components/CombinationFilterPanel.tsx';

const CombinationList = lazy(() => import('../components/CombinationList.tsx'));
const CombinationForm = lazy(() => import('../components/CombinationForm.tsx'));

export default function CombinationAdmin() {
  const {
    simulators,
    categories,
    circuits,
    loadingDependencies,
    isErrorDependencies,
    retryDependencies,
  } = useCombinationDependencies();

  const {
    list,
    filteredList,
    total,
    editing,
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
  } = useCombinationAdminPage();

  const {
    page,
    setPage,
    totalPages,
    paginatedItems,
    startIndex,
    endIndex,
    totalItems,
  } = useAdminPagination(filteredList, { rowHeight: 68, reservedHeight: 510 });

  const contextValue = useMemo<CombinationAdminContextType>(
    () => ({
      simulators,
      categories,
      circuits,
      loadingDependencies,
      list,
      filteredList,
      editing,
      isCreating,
      isSaving,
      handleSave,
      handleCancel,
      handleEditCombination,
    }),
    [
      simulators,
      categories,
      circuits,
      loadingDependencies,
      list,
      filteredList,
      editing,
      isCreating,
      isSaving,
      handleSave,
      handleCancel,
      handleEditCombination,
    ]
  );

  if (loadingCombinations || loadingDependencies) {
    return <AdminLoadingState message="Cargando dependencias..." />;
  }

  if (isError || isErrorDependencies) {
    return (
      <AdminPanelShell>
        <AdminErrorState
          message="No se pudieron cargar las combinaciones"
          detail={error?.message}
          onRetry={() => {
            refetch();
            retryDependencies();
          }}
        />
      </AdminPanelShell>
    );
  }

  const renderTableContent = () => {
    if (list.length === 0) {
      return (
        <AdminEmptyState
          icon={<RiShuffleLine size={28} />}
          message="No hay combinaciones registradas"
        />
      );
    }
    if (filteredList.length === 0) {
      return (
        <AdminEmptyState
          icon={<RiFilter3Line size={28} />}
          message="No hay combinaciones que coincidan con los filtros"
        />
      );
    }
    return (
      <>
        <MuiTableContainer className={ADMIN_TABLE_CONTAINER_CLASS}>
        <MuiTable>
          <MuiTableHead>
            <MuiTableRow>
              <MuiTableCell className={ADMIN_TABLE_HEAD_CELL_CLASS}>
                Simulador
              </MuiTableCell>
              <MuiTableCell className={ADMIN_TABLE_HEAD_CELL_CLASS}>
                Categoría
              </MuiTableCell>
              <MuiTableCell className={ADMIN_TABLE_HEAD_CELL_CLASS}>
                Circuito
              </MuiTableCell>
              <MuiTableCell className={ADMIN_TABLE_HEAD_CELL_CLASS}>
                Desde
              </MuiTableCell>
              <MuiTableCell className={ADMIN_TABLE_HEAD_CELL_CLASS}>
                Hasta
              </MuiTableCell>
              <MuiTableCell
                align="center"
                className={ADMIN_TABLE_HEAD_CELL_CLASS}
              >
                Config.
              </MuiTableCell>
              <MuiTableCell
                align="center"
                className={ADMIN_TABLE_HEAD_CELL_CLASS}
              >
                Usuario
              </MuiTableCell>
              <MuiTableCell
                align="right"
                className={ADMIN_TABLE_HEAD_CELL_CLASS}
              >
                Acciones
              </MuiTableCell>
            </MuiTableRow>
          </MuiTableHead>
          <MuiTableBody>
            <Suspense
              fallback={
                <MuiTableRow>
                  <MuiTableCell colSpan={8} align="center" className="p-4">
                    <Spinner>Cargando combinaciones...</Spinner>
                  </MuiTableCell>
                </MuiTableRow>
              }
            >
              <CombinationList items={paginatedItems} />
            </Suspense>
          </MuiTableBody>
        </MuiTable>
      </MuiTableContainer>
      <AdminPagination
        page={page}
        totalPages={totalPages}
        totalItems={totalItems}
        startIndex={startIndex}
        endIndex={endIndex}
        onPageChange={setPage}
      />
    </>
    );
  };

  return (
    <CombinationAdminProvider value={contextValue}>
      <AdminPanelShell className="space-y-6">
        <AdminSectionHeader
          title="Combinaciones"
          subtitle={`Mostrando ${filteredList.length} de ${total} (${list.length} cargadas)`}
          action={
            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                variant={filtersVisible ? 'contained' : 'outlined'}
                size="small"
                startIcon={<RiFilter3Line size={16} />}
                onClick={() => setFiltersVisible((prev) => !prev)}
              >
                {filtersVisible ? 'Ocultar Filtros' : 'Mostrar Filtros'}
              </Button>
              <Button
                variant="contained"
                startIcon={<RiAddLine size={16} />}
                onClick={handleNewCombination}
              >
                Nueva Combinación
              </Button>
            </div>
          }
        />

        {filtersVisible && <CombinationFilterPanel filters={filters} />}
        {filtersVisible && hasNextPage && (
          <p className="font-sans text-xs text-[#DAD2C8]/70">
            Los filtros se aplican a las combinaciones cargadas. Usá &quot;Cargar
            más&quot; para traer el resto.
          </p>
        )}

        <div ref={formContainerRef}>
          {isCreating && editing && (
            <AdminFormBox title="Crear Nueva Combinación">
              <Suspense
                fallback={
                  <div className="p-4 text-center text-sm text-[#DAD2C8]/60">
                    Cargando formulario...
                  </div>
                }
              >
                <CombinationForm />
              </Suspense>
            </AdminFormBox>
          )}
        </div>

        {renderTableContent()}

        {hasNextPage && (
          <div className="flex justify-center pt-2">
            <Button
              size="small"
              variant="outlined"
              onClick={loadMore}
              disabled={isFetchingNextPage}
            >
              {isFetchingNextPage ? 'Cargando...' : 'Cargar más'}
            </Button>
          </div>
        )}
      </AdminPanelShell>
    </CombinationAdminProvider>
  );
}
