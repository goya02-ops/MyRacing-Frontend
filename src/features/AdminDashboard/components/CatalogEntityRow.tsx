import { lazy, Suspense } from 'react';
import Button from '@mui/material/Button';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import type {
  EntityFormKind,
  EntityFormValues,
} from '../../../components/forms/EntityForm';
import { AdminFormBox } from './AdminFormBox';
import {
  ADMIN_TABLE_BODY_ROW_CLASS,
  ADMIN_TABLE_CELL_CLASS,
} from './adminTableStyles';

const EntityForm = lazy(() => import('../../../components/forms/EntityForm'));

interface CatalogEntityRowProps<T extends EntityFormValues> {
  readonly entity: T;
  readonly kind: EntityFormKind;
  readonly editTitle: string;
  readonly editing: T | null;
  readonly isCreating: boolean;
  readonly isSaving?: boolean;
  readonly onEdit: (entity: T) => void;
  readonly onCancel: () => void;
  readonly onSave: (entity: T) => void;
}

/**
 * Fila compartida para entidades de catálogo (Categorías y Circuitos) con edición inline.
 */
export function CatalogEntityRow<T extends EntityFormValues>({
  entity,
  kind,
  editTitle,
  editing,
  isCreating,
  isSaving,
  onEdit,
  onCancel,
  onSave,
}: Readonly<CatalogEntityRowProps<T>>) {
  const isEditingThis = editing?.id === entity.id && !isCreating;

  return (
    <>
      <TableRow className={ADMIN_TABLE_BODY_ROW_CLASS}>
        <TableCell className={`${ADMIN_TABLE_CELL_CLASS} !font-medium !text-white`}>
          {entity.denomination}
        </TableCell>
        <TableCell className={`${ADMIN_TABLE_CELL_CLASS} whitespace-nowrap`}>
          {entity.abbreviation}
        </TableCell>
        <TableCell className={`${ADMIN_TABLE_CELL_CLASS} min-w-[200px] max-w-md whitespace-normal break-words`}>
          {entity.description || '—'}
        </TableCell>
        <TableCell align="right" className={`${ADMIN_TABLE_CELL_CLASS} whitespace-nowrap`}>
          <Button
            size="small"
            variant={isEditingThis ? 'contained' : 'text'}
            onClick={() => (isEditingThis ? onCancel() : onEdit(entity))}
          >
            {isEditingThis ? 'Cancelar' : 'Editar'}
          </Button>
        </TableCell>
      </TableRow>

      {isEditingThis && (
        <TableRow>
          <TableCell colSpan={4} className="!border-b !border-[#1F1D1A] !p-3">
            <AdminFormBox title={editTitle} className="border-[#F6BB20]/30">
              <Suspense
                fallback={
                  <div className="p-4 text-center text-sm text-[#DAD2C8]/60">
                    Cargando formulario...
                  </div>
                }
              >
                <EntityForm
                  key={editing?.id ?? 'new'}
                  kind={kind}
                  initial={editing as T}
                  onSave={(values) => onSave(values as T)}
                  onCancel={onCancel}
                  isSaving={isSaving}
                />
              </Suspense>
            </AdminFormBox>
          </TableCell>
        </TableRow>
      )}
    </>
  );
}
