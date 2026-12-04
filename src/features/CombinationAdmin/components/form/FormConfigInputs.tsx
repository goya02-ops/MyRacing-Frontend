import type { ChangeEvent } from 'react';
import { Combination } from '../../../../types/entities';
import { AppTextField } from '../../../../components/ui/AppTextField';

interface Props {
  form: Pick<
    Combination,
    'lapsNumber' | 'obligatoryStopsQuantity' | 'raceIntervalMinutes'
  >;
  onInputChange: (e: ChangeEvent<HTMLInputElement>) => void;
}

export function FormConfigInputs({ form, onInputChange }: Props) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <AppTextField
        id="lapsNumber"
        label="Número de Vueltas"
        type="number"
        name="lapsNumber"
        value={form.lapsNumber}
        onChange={onInputChange}
        slotProps={{ htmlInput: { min: 1 } }}
        required
      />

      <AppTextField
        id="obligatoryStopsQuantity"
        label="Paradas Obligatorias"
        type="number"
        name="obligatoryStopsQuantity"
        value={form.obligatoryStopsQuantity}
        onChange={onInputChange}
        slotProps={{ htmlInput: { min: 0 } }}
        required
      />

      <AppTextField
        id="raceIntervalMinutes"
        label="Intervalo (minutos)"
        type="number"
        name="raceIntervalMinutes"
        value={form.raceIntervalMinutes}
        onChange={onInputChange}
        slotProps={{ htmlInput: { min: 1 } }}
        placeholder="Ej: 30"
        required
      />
    </div>
  );
}
