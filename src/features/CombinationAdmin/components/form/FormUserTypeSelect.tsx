import { Combination } from '../../../../types/entities';
import {
  Label,
  Select,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectContent,
} from '../../../../components/tremor/TremorComponents';
import { COMBINATION_USER_TYPE_OPTIONS } from '../../../../utils/combination/userType';

interface Props {
  // Parcial: en una combinación nueva el tipo todavía no está elegido.
  form: Partial<Pick<Combination, 'userType'>>;
  onSelectChange: (name: string, value: string) => void;
}

export function FormUserTypeSelect({ form, onSelectChange }: Props) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <Label htmlFor="userType">Tipo de Usuario</Label>
        <Select
          name="userType"
          // '' mantiene el Select controlado y muestra el placeholder.
          value={form.userType ?? ''}
          onValueChange={(v) => onSelectChange('userType', v)}
          required
        >
          <SelectTrigger id="userType">
            <SelectValue placeholder="Seleccione un tipo" />
          </SelectTrigger>
          <SelectContent>
            {COMBINATION_USER_TYPE_OPTIONS.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
