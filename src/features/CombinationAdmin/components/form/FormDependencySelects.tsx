import {
  CategoryVersion,
  CircuitVersion,
  Combination,
} from '../../../../types/entities';
import { AppSelect } from '../../../../components/ui/AppSelect';
import { useCombinationAdminContext } from '../../../../context/CombinationAdminContext';
import { toId } from '../../../../utils/entityId';
import { getEntityStatusDisplay } from '../../../AdminDashboard/utils/statusDisplay';

interface Props {
  form: Combination;
  selectedSimulator: number | undefined;
  categoryVersions: CategoryVersion[];
  circuitVersions: CircuitVersion[];
  loadingVersions: boolean;
  onSimulatorChange: (value: string) => void;
  onSelectChange: (name: string, value: string) => void;
}

const versionId = (value: Combination['categoryVersion']) =>
  String(toId(value) ?? '');

export function FormDependencySelects({
  form,
  selectedSimulator,
  categoryVersions,
  circuitVersions,
  loadingVersions,
  onSimulatorChange,
  onSelectChange,
}: Props) {
  const { simulators, loadingDependencies } = useCombinationAdminContext();

  const versionPlaceholder = (emptyLabel: string) => {
    if (!selectedSimulator) return 'Elija un simulador primero';
    if (loadingVersions) return 'Cargando versiones...';
    return emptyLabel;
  };

  const simulatorOptions = simulators.map((sim) => ({
    value: String(sim.id),
    label: sim.name,
  }));

  const categoryOptions = categoryVersions.map((cv) => {
    const info =
      typeof cv.category === 'object'
        ? `${cv.category.denomination} (${cv.category.abbreviation})`
        : `Cat ID: ${cv.category}`;
    const statusLabel = getEntityStatusDisplay(cv.status, true).label;
    return { value: String(cv.id), label: `${info} - ${statusLabel}` };
  });

  const circuitOptions = circuitVersions.map((cv) => ({
    value: String(cv.id),
    label:
      typeof cv.circuit === 'object'
        ? cv.circuit.denomination
        : `Circ ID: ${cv.circuit}`,
  }));

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <AppSelect
        id="simulator"
        name="simulator"
        label="1. Simulador"
        value={selectedSimulator?.toString() || ''}
        onValueChange={onSimulatorChange}
        options={simulatorOptions}
        placeholder="Seleccione un simulador"
        disabled={loadingDependencies}
        required
      />

      <AppSelect
        id="categoryVersion"
        name="categoryVersion"
        label="2. Categoría"
        value={versionId(form.categoryVersion)}
        onValueChange={(v) => onSelectChange('categoryVersion', v)}
        options={categoryOptions}
        placeholder={versionPlaceholder('Seleccione una categoría')}
        disabled={!selectedSimulator || loadingVersions}
        required
      />

      <AppSelect
        id="circuitVersion"
        name="circuitVersion"
        label="3. Circuito"
        value={versionId(form.circuitVersion)}
        onValueChange={(v) => onSelectChange('circuitVersion', v)}
        options={circuitOptions}
        placeholder={versionPlaceholder('Seleccione un circuito')}
        disabled={!selectedSimulator || loadingVersions}
        required
      />
    </div>
  );
}
