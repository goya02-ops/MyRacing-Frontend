import Button from '@mui/material/Button';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import { Circuit } from '../../../types/entities.ts';
import {
  ADMIN_TABLE_BODY_ROW_CLASS,
  ADMIN_TABLE_CELL_CLASS,
} from '../../AdminDashboard/components/adminTableStyles';

interface CircuitRowProps {
  readonly circuit: Circuit;
  readonly editing: Circuit | null;
  readonly isCreating: boolean;
  readonly handleEditCircuit: (circuit: Circuit) => void;
  readonly handleCancel: () => void;
}

export function CircuitRow({
  circuit,
  editing,
  isCreating,
  handleEditCircuit,
  handleCancel,
}: Readonly<CircuitRowProps>) {
  const isThisRowEditing = editing?.id === circuit.id && !isCreating;

  return (
    <TableRow className={ADMIN_TABLE_BODY_ROW_CLASS}>
      <TableCell className={`${ADMIN_TABLE_CELL_CLASS} !font-medium !text-white`}>
        {circuit.denomination}
      </TableCell>
      <TableCell className={ADMIN_TABLE_CELL_CLASS}>
        {circuit.abbreviation}
      </TableCell>
      <TableCell className={`${ADMIN_TABLE_CELL_CLASS} max-w-xs truncate`}>
        {circuit.description}
      </TableCell>
      <TableCell align="right" className={ADMIN_TABLE_CELL_CLASS}>
        <Button
          size="small"
          variant={isThisRowEditing ? 'contained' : 'text'}
          onClick={() =>
            isThisRowEditing ? handleCancel() : handleEditCircuit(circuit)
          }
        >
          {isThisRowEditing ? 'Cancelar' : 'Editar'}
        </Button>
      </TableCell>
    </TableRow>
  );
}
