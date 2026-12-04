import { useState } from 'react';
import { Simulator } from '../../../types/entities.ts';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import { AppSelect } from '../../../components/ui/AppSelect';
import { AppTextField } from '../../../components/ui/AppTextField';


interface Props {
  initial: Simulator;
  onSave: (simulator: Simulator) => void;
  onCancel: () => void;
  isSaving?: boolean; 
}

export default function SimulatorForm({
  initial,
  onSave,
  onCancel,
  isSaving, 
}: Props) {
  const [form, setForm] = useState<Simulator>(initial);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
   
    const event = {
      target: { name, value },
    } as React.ChangeEvent<HTMLSelectElement>;
    handleChange(event);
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
          id="name"
          name="name"
          label="Nombre"
          value={form.name}
          onChange={handleChange}
          placeholder="Nombre del simulador"
          required
          disabled={isSaving}
        />

        <AppSelect
          id="status"
          name="status"
          label="Estado"
          value={form.status}
          onValueChange={(value) => handleSelectChange('status', value)}
          options={[
            { value: 'Activo', label: 'Activo' },
            { value: 'Inactivo', label: 'Inactivo' },
          ]}
          placeholder="Selecciona un estado"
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
        <Button
          type="submit"
          variant="contained"
          disabled={isSaving}
        >
          {isSaving ? 'Guardando...' : 'Guardar'}
        </Button>
      </div>
    </form>
  );
}