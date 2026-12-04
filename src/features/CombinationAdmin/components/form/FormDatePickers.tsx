import type { ChangeEvent } from 'react';
import { Combination } from '../../../../types/entities';
import { AppTextField } from '../../../../components/ui/AppTextField';

interface Props {
  form: Pick<Combination, 'dateFrom' | 'dateTo'>;
  onInputChange: (e: ChangeEvent<HTMLInputElement>) => void;
}

export function FormDatePickers({ form, onInputChange }: Props) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <AppTextField
        id="dateFrom"
        label="Fecha y Hora de Inicio"
        type="datetime-local"
        name="dateFrom"
        value={form.dateFrom}
        onChange={onInputChange}
        slotProps={{ inputLabel: { shrink: true } }}
        required
      />

      <AppTextField
        id="dateTo"
        label="Fecha y Hora de Fin"
        type="datetime-local"
        name="dateTo"
        value={form.dateTo}
        onChange={onInputChange}
        slotProps={{ inputLabel: { shrink: true } }}
        required
      />
    </div>
  );
}
