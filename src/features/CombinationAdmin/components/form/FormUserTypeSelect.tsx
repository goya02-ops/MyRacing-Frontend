import { Combination } from '../../../../types/entities';
import { AppSelect } from '../../../../components/ui/AppSelect';
import { COMBINATION_USER_TYPE_OPTIONS } from '../../../../utils/combination/userType';

interface Props {
  // Parcial: en una combinación nueva el tipo todavía no está elegido.
  form: Partial<Pick<Combination, 'userType'>>;
  onSelectChange: (name: string, value: string) => void;
}

export function FormUserTypeSelect({ form, onSelectChange }: Readonly<Props>) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <AppSelect
        id="userType"
        name="userType"
        label="Tipo de Usuario"
        value={form.userType ?? ''}
        onValueChange={(v) => onSelectChange('userType', v)}
        options={COMBINATION_USER_TYPE_OPTIONS}
        placeholder="Seleccione un tipo"
        required
      />
    </div>
  );
}
