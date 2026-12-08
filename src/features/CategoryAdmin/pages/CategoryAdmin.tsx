import { lazy, Suspense } from 'react';
import Button from '@mui/material/Button';
import MuiTable from '@mui/material/Table';
import MuiTableBody from '@mui/material/TableBody';
import MuiTableCell from '@mui/material/TableCell';
import MuiTableContainer from '@mui/material/TableContainer';
import MuiTableHead from '@mui/material/TableHead';
import MuiTableRow from '@mui/material/TableRow';
import { RiAddLine } from '@remixicon/react';
import { Category } from '../../../types/entities';
import { useEntityCRUD } from '../../../hooks/useEntityCRUD';
import { useScrollToElement } from '../../../hooks/useScrollToElement';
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
import { CategoryRow } from '../components/CategoryRow';

const EntityForm = lazy(() => import('../../../components/forms/EntityForm'));

export default function CategoryAdmin() {
  const {
    list,
    editing,
    isCreating,
    isSaving,
    loading,
    isError,
    error,
    refetch,
    handleSave,
    handleCancel,
    handleNew: handleNewCategory,
    handleEdit: handleEditCategory,
  } = useEntityCRUD(Category);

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
    return <AdminLoadingState message="Cargando categorías..." />;
  }

  if (isError) {
    return (
      <AdminPanelShell>
        <AdminErrorState
          message="No se pudieron cargar las categorías"
          detail={error?.message}
          onRetry={refetch}
        />
      </AdminPanelShell>
    );
  }

  return (
    <AdminPanelShell className="space-y-6">
      <AdminSectionHeader
        title="Categorías"
        count={list.length}
        countLabel="registradas"
        action={
          <Button
            variant="contained"
            startIcon={<RiAddLine size={16} />}
            onClick={handleNewCategory}
          >
            Nueva Categoría
          </Button>
        }
      />

      <div ref={formContainerRef}>
        {isCreating && editing && (
          <AdminFormBox title="Crear Nueva Categoría">
            <Suspense
              fallback={
                <div className="p-4 text-center text-sm text-[#DAD2C8]/60">
                  Cargando formulario...
                </div>
              }
            >
              <EntityForm
                key={editing?.id ?? 'new'}
                kind="category"
                initial={editing}
                onCancel={handleCancel}
                onSave={handleSave}
                isSaving={isSaving}
              />
            </Suspense>
          </AdminFormBox>
        )}
      </div>

      {list.length === 0 ? (
        <AdminEmptyState message="No hay categorías para mostrar" />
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
              {paginatedItems.map((category) => (
                <CategoryRow
                  key={category.id}
                  category={category}
                  editing={editing}
                  isCreating={isCreating}
                  isSaving={isSaving}
                  handleEditCategory={handleEditCategory}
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
