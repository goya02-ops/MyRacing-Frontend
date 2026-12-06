import { AppSelect } from '../../../components/ui/AppSelect';
import { AppTextField } from '../../../components/ui/AppTextField';
import { useCombinationAdminContext } from '../../../context/CombinationAdminContext.tsx';
import { COMBINATION_USER_TYPE_OPTIONS } from '../../../utils/combination/userType.ts';
import { AdminFormBox } from '../../AdminDashboard/components/AdminFormBox';
import type {
  CombinationFilterLogic,
  UserTypeFilter,
} from '../hooks/useCombinationFilters';

interface FilterPanelProps {
  readonly filters: CombinationFilterLogic;
}

export default function CombinationFilterPanel({
  filters,
}: Readonly<FilterPanelProps>) {
  const { simulators, categories, circuits } = useCombinationAdminContext();

  const {
    filterSimulatorId,
    setFilterSimulatorId,
    filterCategoryId,
    setFilterCategoryId,
    filterCircuitId,
    setFilterCircuitId,
    filterUserType,
    setFilterUserType,
    filterDateFrom,
    setFilterDateFrom,
    filterDateTo,
    setFilterDateTo,
  } = filters;

  return (
    <AdminFormBox className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AppSelect
          label="Simulador"
          value={String(filterSimulatorId)}
          onValueChange={(v) =>
            setFilterSimulatorId(v === 'ALL' ? 'ALL' : Number(v))
          }
          options={[
            { value: 'ALL', label: 'Todos' },
            ...simulators.map((s) => ({ value: String(s.id), label: s.name })),
          ]}
        />
        <AppSelect
          label="Categoría"
          value={String(filterCategoryId)}
          onValueChange={(v) =>
            setFilterCategoryId(v === 'ALL' ? 'ALL' : Number(v))
          }
          options={[
            { value: 'ALL', label: 'Todas' },
            ...categories.map((c) => ({
              value: String(c.id),
              label: c.denomination,
            })),
          ]}
        />
        <AppSelect
          label="Circuito"
          value={String(filterCircuitId)}
          onValueChange={(v) =>
            setFilterCircuitId(v === 'ALL' ? 'ALL' : Number(v))
          }
          options={[
            { value: 'ALL', label: 'Todos' },
            ...circuits.map((c) => ({
              value: String(c.id),
              label: c.denomination,
            })),
          ]}
        />
        <AppSelect
          label="Tipo Usuario"
          value={filterUserType}
          onValueChange={(v) => setFilterUserType(v as UserTypeFilter)}
          options={[
            { value: 'ALL', label: 'Todos' },
            ...COMBINATION_USER_TYPE_OPTIONS,
          ]}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <AppTextField
          id="filterDateFrom"
          label="Vigente Desde"
          type="date"
          value={filterDateFrom}
          onChange={(e) => setFilterDateFrom(e.target.value)}
          slotProps={{ inputLabel: { shrink: true } }}
        />
        <AppTextField
          id="filterDateTo"
          label="Vigente Hasta"
          type="date"
          value={filterDateTo}
          onChange={(e) => setFilterDateTo(e.target.value)}
          slotProps={{ inputLabel: { shrink: true } }}
        />
      </div>
    </AdminFormBox>
  );
}
