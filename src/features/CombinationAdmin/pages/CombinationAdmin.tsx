import { lazy, Suspense, useMemo } from 'react';

import { useCombinationDependencies } from '../hooks/useCombinationDependencies.ts';
import { useCombinationAdminPage } from '../hooks/useCombinationAdminPage.ts';
import {
  CombinationAdminProvider,
  type CombinationAdminContextType,
} from '../../../context/CombinationAdminContext.tsx';

import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Divider from '@mui/material/Divider';
import { StatusChip } from '../../../components/ui/StatusChip';
import MuiTable from '@mui/material/Table';
import MuiTableBody from '@mui/material/TableBody';
import MuiTableCell from '@mui/material/TableCell';
import MuiTableContainer from '@mui/material/TableContainer';
import MuiTableHead from '@mui/material/TableHead';
import MuiTableRow from '@mui/material/TableRow';
import CombinationFilterPanel from '../components/CombinationFilterPanel.tsx';
import Spinner from '../../../components/Spinner.tsx';

const CombinationList = lazy(() => import('../components/CombinationList.tsx'));
const CombinationForm = lazy(() => import('../components/CombinationForm.tsx'));

export default function CombinationAdmin() {
  const { simulators, categories, circuits, loadingDependencies } =
    useCombinationDependencies();

  const {
    list,
    filteredList,
    total,
    editing,
    loading: loadingCombinations,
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
      handleSave,
      handleCancel,
      handleEditCombination,
    ]
  );

  if (loadingCombinations || loadingDependencies) {
    return (
      <div className="flex justify-center items-center py-20">
        <Spinner>Cargando dependencias...</Spinner>
      </div>
    );
  }

  return (
    <CombinationAdminProvider value={contextValue}>
      <div className="space-y-6">
        <Card variant="glass" className="p-6 text-gray-200">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4 sm:gap-0">
            <div className="flex items-center gap-4">
              <h2 className="text-xl font-semibold">
                Administrar Combinaciones
              </h2>
              <StatusChip
                statusVariant="neutral"
                label={`${filteredList.length} de ${total} (${list.length} cargadas)`}
              />
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setFiltersVisible((prev) => !prev)}
                className={`... (clases del botón de filtro) ...`}
              >
                {filtersVisible ? 'Ocultar Filtros' : 'Mostrar Filtros'}
              </button>
              <Button
                variant="contained"
                onClick={handleNewCombination}
                className="w-full sm:w-auto"
              >
                + Nueva Combinación
              </Button>
            </div>
          </div>

          {filtersVisible && <CombinationFilterPanel filters={filters} />}
          {filtersVisible && hasNextPage && (
            <p className="text-xs text-gray-500 mt-2">
              Los filtros se aplican a las combinaciones cargadas. Usá "Cargar
              más" para traer el resto.
            </p>
          )}

          <div ref={formContainerRef}>
            {isCreating && editing && (
              <div className="mb-6">
                <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-700">
                  <h3 className="text-lg font-semibold mb-4 text-orange-400">
                    Crear Nueva Combinación
                  </h3>
                  <Suspense
                    fallback={
                      <div className="text-center p-4">
                        Cargando formulario...
                      </div>
                    }
                  >
                    <CombinationForm />
                  </Suspense>
                </div>
                <Divider className="my-6" />
              </div>
            )}
          </div>

          {list.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🎮</div>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                No hay combinaciones registradas
              </p>
            </div>
          ) : (
            <MuiTableContainer>
              <MuiTable>
                <MuiTableHead>
                  <MuiTableRow>
                    <MuiTableCell>Simulador</MuiTableCell>
                    <MuiTableCell>Categoría</MuiTableCell>
                    <MuiTableCell>Circuito</MuiTableCell>
                    <MuiTableCell>Desde</MuiTableCell>
                    <MuiTableCell>Hasta</MuiTableCell>
                    <MuiTableCell align="center">Config.</MuiTableCell>
                    <MuiTableCell align="center">Usuario</MuiTableCell>
                    <MuiTableCell align="right">Acciones</MuiTableCell>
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
                    <CombinationList />
                  </Suspense>
                </MuiTableBody>
              </MuiTable>
            </MuiTableContainer>
          )}

          {hasNextPage && (
            <div className="flex justify-center p-6">
              <Button
                variant="outlined"
                onClick={loadMore}
                disabled={isFetchingNextPage}
              >
                {isFetchingNextPage ? 'Cargando...' : 'Cargar más'}
              </Button>
            </div>
          )}
        </Card>
      </div>
    </CombinationAdminProvider>
  );
}
