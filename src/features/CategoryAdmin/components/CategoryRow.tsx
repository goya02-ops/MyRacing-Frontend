import { lazy, Suspense } from 'react';
import Button from '@mui/material/Button';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import { Category } from '../../../types/entities';
import { AdminFormBox } from '../../AdminDashboard/components/AdminFormBox';
import {
  ADMIN_TABLE_BODY_ROW_CLASS,
  ADMIN_TABLE_CELL_CLASS,
} from '../../AdminDashboard/components/adminTableStyles';

const EntityForm = lazy(() => import('../../../components/forms/EntityForm'));

interface CategoryRowProps {
  readonly category: Category;
  readonly editing: Category | null;
  readonly isCreating: boolean;
  readonly handleEditCategory: (category: Category) => void;
  readonly handleCancel: () => void;
  readonly handleSave: (category: Category) => void;
}

export function CategoryRow({
  category,
  editing,
  isCreating,
  handleEditCategory,
  handleCancel,
  handleSave,
}: Readonly<CategoryRowProps>) {
  const isEditingThis = editing?.id === category.id && !isCreating;

  return (
    <>
      <TableRow className={ADMIN_TABLE_BODY_ROW_CLASS}>
        <TableCell className={`${ADMIN_TABLE_CELL_CLASS} !font-medium !text-white`}>
          {category.denomination}
        </TableCell>
        <TableCell className={ADMIN_TABLE_CELL_CLASS}>
          {category.abbreviation}
        </TableCell>
        <TableCell className={`${ADMIN_TABLE_CELL_CLASS} max-w-xs truncate`}>
          {category.description}
        </TableCell>
        <TableCell align="right" className={ADMIN_TABLE_CELL_CLASS}>
          <Button
            size="small"
            variant={isEditingThis ? 'contained' : 'text'}
            onClick={() =>
              isEditingThis ? handleCancel() : handleEditCategory(category)
            }
          >
            {isEditingThis ? 'Cancelar' : 'Editar'}
          </Button>
        </TableCell>
      </TableRow>

      {isEditingThis && (
        <TableRow>
          <TableCell colSpan={4} className="!border-b !border-white/[0.08] !p-3">
            <AdminFormBox title="Editar Categoría" className="border-[#F6BB20]/30">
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
                  initial={editing as Category}
                  onSave={handleSave}
                  onCancel={handleCancel}
                />
              </Suspense>
            </AdminFormBox>
          </TableCell>
        </TableRow>
      )}
    </>
  );
}
