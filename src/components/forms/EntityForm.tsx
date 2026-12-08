import { useState, type ChangeEvent } from 'react';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import { AppTextField } from '../ui/AppTextField';

export type EntityFormKind = 'category' | 'circuit';

export interface EntityFormValues {
  id?: number;
  denomination: string;
  abbreviation: string;
  description: string;
}

const KIND_PLACEHOLDERS: Record<
  EntityFormKind,
  { denomination: string; abbreviation: string }
> = {
  category: {
    denomination: 'Ej: Turismo Carretera',
    abbreviation: 'Ej: TC',
  },
  circuit: {
    denomination: 'Ej: Autódromo Juan y Oscar Gálvez',
    abbreviation: 'Ej: BA GP',
  },
};

interface Props {
  kind: EntityFormKind;
  initial: EntityFormValues;
  onSave: (entity: EntityFormValues) => void;
  onCancel: () => void;
  isSaving?: boolean;
}

export default function EntityForm({
  kind,
  initial,
  onSave,
  onCancel,
  isSaving,
}: Props) {
  const [form, setForm] = useState<EntityFormValues>(initial);
  const placeholders = KIND_PLACEHOLDERS[kind];

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave(form);
      }}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <AppTextField
          id="denomination"
          name="denomination"
          label="Denominación"
          value={form.denomination}
          onChange={handleChange}
          placeholder={placeholders.denomination}
          disabled={isSaving}
          required
        />
        <AppTextField
          id="abbreviation"
          name="abbreviation"
          label="Abreviación"
          value={form.abbreviation}
          onChange={handleChange}
          placeholder={placeholders.abbreviation}
          disabled={isSaving}
          required
          slotProps={{ htmlInput: { maxLength: 10 } }}
        />
      </div>

      <AppTextField
        id="description"
        name="description"
        label="Descripción"
        value={form.description}
        onChange={handleChange}
        placeholder="Descripción (opcional)"
        disabled={isSaving}
      />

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
