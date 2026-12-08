import { Combination } from '../../../types/entities';
import { useCombinationForm } from '../hooks/useCombinationForm';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import { useCombinationAdminContext } from '../../../context/CombinationAdminContext.tsx';

import { FormDependencySelects } from './form/FormDependencySelects';
import { FormDatePickers } from './form/FormDatePickers.tsx';
import { FormConfigInputs } from './form/FormConfigInputs';
import { FormUserTypeSelect } from './form/FormUserTypeSelect';

export default function CombinationForm() {
  const { editing, isSaving, simulators, handleSave, handleCancel } =
    useCombinationAdminContext();

  const initial = editing as Combination;

  const {
    form,
    selectedSimulator,
    categoryVersions,
    circuitVersions,
    loading,
    handleSimulatorChange,
    handleSelectChange,
    handleInputChange,
  } = useCombinationForm({ initial, simulators });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSave(form);
      }}
      className="space-y-6"
    >
      <FormDependencySelects
        form={form}
        selectedSimulator={selectedSimulator}
        categoryVersions={categoryVersions}
        circuitVersions={circuitVersions}
        loadingVersions={loading}
        onSimulatorChange={handleSimulatorChange}
        onSelectChange={handleSelectChange}
      />

      <Divider />

      <FormDatePickers form={form} onInputChange={handleInputChange} />

      <Divider />

      <FormConfigInputs form={form} onInputChange={handleInputChange} />

      <Divider />

      <FormUserTypeSelect form={form} onSelectChange={handleSelectChange} />

      <div className="flex justify-end gap-3 pt-4">
        <Button
          type="button"
          variant="outlined"
          onClick={handleCancel}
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
