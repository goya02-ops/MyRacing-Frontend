import { lazy, Suspense } from 'react';
import Button from '@mui/material/Button';
import MuiTable from '@mui/material/Table';
import MuiTableBody from '@mui/material/TableBody';
import MuiTableCell from '@mui/material/TableCell';
import MuiTableContainer from '@mui/material/TableContainer';
import MuiTableHead from '@mui/material/TableHead';
import MuiTableRow from '@mui/material/TableRow';
import { RiAddLine } from '@remixicon/react';
import { Circuit } from '../../../types/entities';
import { useEntityCRUD } from '../../../hooks/useEntityCRUD.ts';
import { useScrollToElement } from '../../../hooks/useScrollToElement.ts';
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
import { CircuitRow } from '../components/CircuitRow.tsx';

const EntityForm = lazy(() => import('../../../components/forms/EntityForm'));

export default function CircuitAdmin() {
  const {
    list,
    loading,
    isError,
    error,
    refetch,
    editing,
    isCreating,
    isSaving,
    handleNew: handleNewCircuit,
    handleEdit: handleEditCircuit,
    handleCancel,
    handleSave,
  } = useEntityCRUD(Circuit);

  const formContainerRef = useScrollToElement<HTMLDivElement>(
    isCreating ? editing : null
  );
  const {
    page,
    setPage,
    totalPages,
    paginatedItems,
    startIndex,
    endIndex,
    totalItems,
  } = useAdminPagination(list);

  if (loading) {
    return <AdminLoadingState message="Cargando circuitos..." />;
  }

  if (isError) {
    return (
      <AdminPanelShell>
        <AdminErrorState
          message="No se pudieron cargar los circuitos"
          detail={error?.message}
          onRetry={refetch}
        />
      </AdminPanelShell>
    );
  }

  return (
    <AdminPanelShell className="space-y-6">
      <AdminSectionHeader
        title="Circuitos"
        count={list.length}
        countLabel="registrados"
        action={
          <Button
            variant="contained"
            startIcon={<RiAddLine size={16} />}
            onClick={handleNewCircuit}
          >
            Nuevo Circuito
          </Button>
        }
      />

      <div ref={formContainerRef}>
        {isCreating && editing && (
          <AdminFormBox title="Crear Nuevo Circuito">
            <Suspense
              fallback={
                <div className="p-4 text-center text-sm text-[#DAD2C8]/60">
                  Cargando formulario...
                </div>
              }
            >
              <EntityForm
                key={editing?.id ?? 'new'}
                kind="circuit"
                initial={editing}
                onSave={handleSave}
                onCancel={handleCancel}
                isSaving={isSaving}
              />
            </Suspense>
          </AdminFormBox>
        )}
      </div>

      {list.length === 0 ? (
        <AdminEmptyState message="No hay circuitos para mostrar" />
      ) : (
        <MuiTableContainer className={ADMIN_TABLE_CONTAINER_CLASS}>
          <MuiTable>
            <MuiTableHead>
              <MuiTableRow>
                <MuiTableCell className={ADMIN_TABLE_HEAD_CELL_CLASS}>
                  Denominación
                </MuiTableCell>
                <MuiTableCell className={ADMIN_TABLE_HEAD_CELL_CLASS}>
                  Abreviatura
                </MuiTableCell>
                <MuiTableCell className={ADMIN_TABLE_HEAD_CELL_CLASS}>
                  Descripción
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
              {paginatedItems.map((circuit) => (
                <CircuitRow
                  key={circuit.id}
                  circuit={circuit}
                  editing={editing}
                  isCreating={isCreating}
                  isSaving={isSaving}
                  handleEditCircuit={handleEditCircuit}
                  handleCancel={handleCancel}
                  handleSave={handleSave}
                />
              ))}
            </MuiTableBody>
          </MuiTable>
        </MuiTableContainer>
      )}

      <AdminPagination
        page={page}
        totalPages={totalPages}
        totalItems={totalItems}
        startIndex={startIndex}
        endIndex={endIndex}
        onPageChange={setPage}
      />
    </AdminPanelShell>
  );
}
