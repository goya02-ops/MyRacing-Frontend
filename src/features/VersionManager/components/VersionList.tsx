import Button from '@mui/material/Button';
import MuiTable from '@mui/material/Table';
import MuiTableBody from '@mui/material/TableBody';
import MuiTableCell from '@mui/material/TableCell';
import MuiTableContainer from '@mui/material/TableContainer';
import MuiTableHead from '@mui/material/TableHead';
import MuiTableRow from '@mui/material/TableRow';
import { CategoryVersion, CircuitVersion } from '../../../types/entities';
import { StatusChip } from '../../../components/ui/StatusChip';
import { AdminEmptyState } from '../../AdminDashboard/components/AdminEmptyState';
import {
  ADMIN_TABLE_BODY_ROW_CLASS,
  ADMIN_TABLE_CELL_CLASS,
  ADMIN_TABLE_CONTAINER_CLASS,
  ADMIN_TABLE_HEAD_CELL_CLASS,
} from '../../AdminDashboard/components/adminTableStyles';
import { getEntityStatusDisplay } from '../../AdminDashboard/utils/statusDisplay';

interface VersionListProps {
  readonly isCategory: boolean;
  readonly versions: (CategoryVersion | CircuitVersion)[];
  readonly editingVersion: CategoryVersion | CircuitVersion | null;
  readonly isCreatingVersion: boolean;
  readonly handleEditVersion: (version: CategoryVersion | CircuitVersion) => void;
  readonly handleCancelVersion: () => void;
}

export function VersionList({
  isCategory,
  versions,
  editingVersion,
  isCreatingVersion,
  handleEditVersion,
  handleCancelVersion,
}: Readonly<VersionListProps>) {
  if (versions.length === 0) {
    return (
      <AdminEmptyState message="No hay versiones registradas para este simulador" />
    );
  }

  return (
    <MuiTableContainer className={ADMIN_TABLE_CONTAINER_CLASS}>
      <MuiTable size="small">
        <MuiTableHead>
          <MuiTableRow>
            <MuiTableCell className={ADMIN_TABLE_HEAD_CELL_CLASS}>
              Denominación
            </MuiTableCell>
            <MuiTableCell className={ADMIN_TABLE_HEAD_CELL_CLASS}>
              Estado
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
          {versions.map((v) => {
            const denomination = isCategory
              ? (v as CategoryVersion).category?.denomination
              : (v as CircuitVersion).circuit?.denomination;
            const isEditingThis =
              editingVersion?.id === v.id && !isCreatingVersion;

            const statusDisplay = getEntityStatusDisplay(v.status, true);

            return (
              <MuiTableRow key={v.id} className={ADMIN_TABLE_BODY_ROW_CLASS}>
                <TableCellContent>{denomination || 'N/A'}</TableCellContent>
                <MuiTableCell className={ADMIN_TABLE_CELL_CLASS}>
                  <StatusChip
                    statusVariant={statusDisplay.variant}
                    label={statusDisplay.label}
                  />
                </MuiTableCell>
                <MuiTableCell align="right" className={ADMIN_TABLE_CELL_CLASS}>
                  <Button
                    size="small"
                    variant={isEditingThis ? 'contained' : 'text'}
                    onClick={() =>
                      isEditingThis
                        ? handleCancelVersion()
                        : handleEditVersion(v)
                    }
                  >
                    {isEditingThis ? 'Cancelar' : 'Editar'}
                  </Button>
                </MuiTableCell>
              </MuiTableRow>
            );
          })}
        </MuiTableBody>
      </MuiTable>
    </MuiTableContainer>
  );
}

function TableCellContent({
  children,
}: Readonly<{ children: string }>) {
  return (
    <MuiTableCell className={`${ADMIN_TABLE_CELL_CLASS} !font-medium !text-white`}>
      {children}
    </MuiTableCell>
  );
}
