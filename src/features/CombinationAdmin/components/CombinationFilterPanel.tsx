import {
  Label,
  Select,
  SelectItem,
  Input,
  SelectTrigger,
  SelectValue,
  SelectContent,
} from '../../../components/tremor/TremorComponents';
import { useCombinationAdminContext } from '../../../context/CombinationAdminContext.tsx';
import { COMBINATION_USER_TYPE_OPTIONS } from '../../../utils/combination/userType.ts';

import type {
  CombinationFilterLogic,
  UserTypeFilter,
} from '../hooks/useCombinationFilters';

interface FilterPanelProps {
  filters: CombinationFilterLogic;
}

export default function CombinationFilterPanel({ filters }: FilterPanelProps) {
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
    <div className="mb-6 space-y-4 rounded-lg border border-gray-700 bg-gray-900/50 p-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Label>Simulador</Label>
          <Select
            value={String(filterSimulatorId)}
            onValueChange={(v) =>
              setFilterSimulatorId(v === 'ALL' ? 'ALL' : Number(v))
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Todos</SelectItem>
              {simulators.map((s) => (
                <SelectItem key={s.id} value={String(s.id)}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Categoría</Label>
          <Select
            value={String(filterCategoryId)}
            onValueChange={(v) =>
              setFilterCategoryId(v === 'ALL' ? 'ALL' : Number(v))
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Todas</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.id} value={String(c.id)}>
                  {c.denomination}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Circuito</Label>
          <Select
            value={String(filterCircuitId)}
            onValueChange={(v) =>
              setFilterCircuitId(v === 'ALL' ? 'ALL' : Number(v))
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Todos</SelectItem>
              {circuits.map((c) => (
                <SelectItem key={c.id} value={String(c.id)}>
                  {c.denomination}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Tipo Usuario</Label>
          <Select
            value={filterUserType}
            onValueChange={(v) => setFilterUserType(v as UserTypeFilter)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Todos</SelectItem>
              {COMBINATION_USER_TYPE_OPTIONS.map(({ value, label }) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label>Vigente Desde</Label>
          <Input
            type="date"
            value={filterDateFrom}
            onChange={(e) => setFilterDateFrom(e.target.value)}
          />
        </div>
        <div>
          <Label>Vigente Hasta</Label>
          <Input
            type="date"
            value={filterDateTo}
            onChange={(e) => setFilterDateTo(e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}
