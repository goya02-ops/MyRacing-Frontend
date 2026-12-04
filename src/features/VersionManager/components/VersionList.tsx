import Button from '@mui/material/Button';
import { StatusChip } from '../../../components/ui/StatusChip';
import MuiTable from '@mui/material/Table';
import MuiTableBody from '@mui/material/TableBody';
import MuiTableCell from '@mui/material/TableCell';
import MuiTableContainer from '@mui/material/TableContainer';
import MuiTableHead from '@mui/material/TableHead';
import MuiTableRow from '@mui/material/TableRow';
import { CategoryVersion, CircuitVersion } from '../../../types/entities';

interface VersionListProps {
  isCategory: boolean;
  versions: (CategoryVersion | CircuitVersion)[];
  editingVersion: CategoryVersion | CircuitVersion | null;
  isCreatingVersion: boolean;
  handleEditVersion: (version: CategoryVersion | CircuitVersion) => void;
  handleCancelVersion: () => void;
}

export function VersionList({
  isCategory,
  versions,
  editingVersion,
  isCreatingVersion,
  handleEditVersion,
  handleCancelVersion,
}: VersionListProps) {
  return (
    <MuiTableContainer>
      <MuiTable>
        <MuiTableHead>
          <MuiTableRow>
            <MuiTableCell>Denominación</MuiTableCell>
            <MuiTableCell>Estado</MuiTableCell>
            <MuiTableCell align="right">Acciones</MuiTableCell>
          </MuiTableRow>
        </MuiTableHead>
        <MuiTableBody>
          {versions.map((v: any) => (
            <MuiTableRow key={v.id}>
              <MuiTableCell className="font-medium">
                {(isCategory
                  ? v.category?.denomination
                  : v.circuit?.denomination) || 'N/A'}
              </MuiTableCell>
              <MuiTableCell>
                <StatusChip
                  statusVariant={v.status === 'Activo' ? 'success' : 'error'}
                  label={v.status}
                />
              </MuiTableCell>
              <MuiTableCell align="right">
                <Button
                  variant={
                    editingVersion?.id === v.id && !isCreatingVersion
                      ? 'contained'
                      : 'text'
                  }
                  onClick={() =>
                    editingVersion?.id === v.id && !isCreatingVersion
                      ? handleCancelVersion()
                      : handleEditVersion(v)
                  }
                >
                  {editingVersion?.id === v.id && !isCreatingVersion
                    ? 'Cancelar'
                    : 'Editar'}
                </Button>
              </MuiTableCell>
            </MuiTableRow>
          ))}
        </MuiTableBody>
      </MuiTable>
    </MuiTableContainer>
  );
}
