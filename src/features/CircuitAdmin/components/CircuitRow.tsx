import { Circuit } from '../../../types/entities.ts';
import { CatalogEntityRow } from '../../AdminDashboard/components/CatalogEntityRow';

interface CircuitRowProps {
  readonly circuit: Circuit;
  readonly editing: Circuit | null;
  readonly isCreating: boolean;
  readonly isSaving?: boolean;
  readonly handleEditCircuit: (circuit: Circuit) => void;
  readonly handleCancel: () => void;
  readonly handleSave: (circuit: Circuit) => void;
}

export function CircuitRow({
  circuit,
  editing,
  isCreating,
  isSaving,
  handleEditCircuit,
  handleCancel,
  handleSave,
}: Readonly<CircuitRowProps>) {
  return (
    <CatalogEntityRow
      entity={circuit}
      kind="circuit"
      editTitle={`Editar Circuito: ${circuit.denomination}`}
      editing={editing}
      isCreating={isCreating}
      isSaving={isSaving}
      onEdit={handleEditCircuit}
      onCancel={handleCancel}
      onSave={handleSave}
    />
  );
}
