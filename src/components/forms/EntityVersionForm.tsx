import { useState } from 'react';
import {
  Category,
  CategoryVersion,
  Circuit,
  Simulator,
} from '../../types/entities';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import { AppSelect } from '../ui/AppSelect';
import { AppTextField } from '../ui/AppTextField';

export type EntityVersionKind = 'category' | 'circuit';

export type EntityVersionValues = Omit<CategoryVersion, 'category'> & {
  category?: Category | number;
  circuit?: Circuit | number;
};

const KIND_CONFIG: Record<
  EntityVersionKind,
  { label: string; placeholder: string }
> = {
  category: { label: 'Categoría', placeholder: 'Seleccione una categoría' },
  circuit: { label: 'Circuito', placeholder: 'Seleccione un circuito' },
};

interface Props {
  kind: EntityVersionKind;
  initial: EntityVersionValues;
  options: (Category | Circuit)[];
  onSave: (version: EntityVersionValues) => void;
  onCancel: () => void;
  isSaving?: boolean;
}

const optionId = (option: Category | Circuit) => String(option.id);

const linkId = (link: EntityVersionValues['category' | 'circuit']) =>
  typeof link === 'object' && link !== null
    ? link.id?.toString() || ''
    : String(link ?? '');

const simulatorName = (simulator?: Simulator) =>
  typeof simulator === 'object' && simulator !== null ? simulator.name : '';

export default function EntityVersionForm({
  kind,
  initial,
  options,
  onSave,
  onCancel,
  isSaving,
}: Props) {
  const [form, setForm] = useState<EntityVersionValues>(initial);
  const config = KIND_CONFIG[kind];

  const handleLinkChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      [kind]: value ? Number(value) : undefined,
    }));
  };

  const handleStatusChange = (value: string) => {
    setForm((prev) => ({ ...prev, status: value }));
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave(form);
      }}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <AppSelect
          id={kind}
          name={kind}
          label={config.label}
          value={linkId(form[kind])}
          onValueChange={handleLinkChange}
          options={options.map((option) => ({
            value: optionId(option),
            label: `${option.denomination} (${option.abbreviation})`,
          }))}
          placeholder={config.placeholder}
          required
          disabled={isSaving}
        />

        <AppTextField
          id="simulator"
          name="simulator"
          label="Simulador"
          value={simulatorName(form.simulator)}
          disabled
          slotProps={{ htmlInput: { readOnly: true } }}
        />

        <AppSelect
          id="status"
          name="status"
          label="Estado"
          value={form.status}
          onValueChange={handleStatusChange}
          options={[
            { value: 'Activo', label: 'Activo' },
            { value: 'Inactivo', label: 'Inactivo' },
          ]}
          placeholder="Seleccione un estado"
          required
          disabled={isSaving}
        />
      </div>

      <Divider className="pt-2" />

      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="outlined"
          onClick={onCancel}
          disabled={isSaving}
        >
          Cancelar
        </Button>
        <Button type="submit" variant="contained" disabled={isSaving}>
          {isSaving ? 'Guardando...' : 'Guardar'}
        </Button>
      </div>
    </form>
  );
}
