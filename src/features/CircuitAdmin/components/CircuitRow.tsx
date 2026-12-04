import { Circuit } from '../../../types/entities.ts';
import Button from '@mui/material/Button';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';

interface CircuitRowProps {
  circuit: Circuit;
  editing: Circuit | null;
  isCreating: boolean;

  // Handlers que vienen del hook
  handleEditCircuit: (circuit: Circuit) => void;
  handleCancel: () => void;
}

export const CircuitRow: React.FC<CircuitRowProps> = ({
  circuit,
  editing,
  isCreating,
  handleEditCircuit,
  handleCancel,
}) => {
  const isThisRowEditing = editing?.id === circuit.id && !isCreating;

  return (
    <TableRow>
      <TableCell className="font-medium">{circuit.denomination}</TableCell>
      <TableCell>{circuit.abbreviation}</TableCell>
      <TableCell className="truncate max-w-xs">{circuit.description}</TableCell>
      <TableCell className="text-right">
        <Button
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
};
