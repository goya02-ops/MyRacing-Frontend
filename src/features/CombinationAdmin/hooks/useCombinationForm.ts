import { useQuery } from '@tanstack/react-query';
import { fetchSimulatorWithVersions } from '../../../services/simulatorService.ts';
import {
  Combination,
  CategoryVersion,
  CircuitVersion,
  type Simulator,
} from '../../../types/entities.ts';
import { useState, useCallback, useMemo } from 'react';
import { QUERY_KEYS } from '../../../utils/queryKeys';
import { toId } from '../../../utils/entityId.ts';

interface UseCombinationFormProps {
  initial: Combination;
  simulators?: readonly Simulator[];
}

interface UseCombinationFormReturn {
  form: Combination;
  selectedSimulator: number | undefined;
  categoryVersions: CategoryVersion[];
  circuitVersions: CircuitVersion[];
  loading: boolean;
  handleSimulatorChange: (value: string) => void;
  handleSelectChange: (name: string, value: string) => void;
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function useCombinationForm({
  initial,
  simulators = [],
}: UseCombinationFormProps): UseCombinationFormReturn {
  const initialSimulatorId = useMemo(() => {
    if (!initial.id) return undefined;

    for (const version of [initial.categoryVersion, initial.circuitVersion]) {
      if (!version || typeof version !== 'object') continue;
      const sim = version.simulator;
      if (typeof sim === 'number') return sim;
      if (sim && typeof sim === 'object') {
        if (typeof sim.id === 'number') return sim.id;
        if (sim.name) {
          const matched = simulators.find((item) => item.name === sim.name);
          if (typeof matched?.id === 'number') return matched.id;
        }
      }
    }

    return undefined;
  }, [initial, simulators]);
  
  const [form, setForm] = useState<Combination>(() => ({
    ...initial,
    categoryVersion: toId(
      initial.categoryVersion
    ) as Combination['categoryVersion'],
    circuitVersion: toId(
      initial.circuitVersion
    ) as Combination['circuitVersion'],
    raceIntervalMinutes: initial.raceIntervalMinutes || 30,
  }));

  const [selectedSimulator, setSelectedSimulator] = useState<number | undefined>(initialSimulatorId);
  
  const { data, isLoading: loadingVersions } = useQuery({
    queryKey: [QUERY_KEYS.SIMULATOR_VERSIONS, selectedSimulator],
    queryFn: () => fetchSimulatorWithVersions(selectedSimulator!),
    enabled: !!selectedSimulator, 
    staleTime: Infinity, 
  });

  const categoryVersions = data?.categoryVersions || [];
  const circuitVersions = data?.circuitVersions || [];
  const loading = loadingVersions; 

  const handleSimulatorChange = useCallback(
    (value: string) => {
      const simId = value ? Number(value) : undefined;
      setSelectedSimulator(simId);
      
      setForm((prev) => ({
        ...prev,
        categoryVersion: undefined,
        circuitVersion: undefined,
      }));
    },
    [setForm, setSelectedSimulator]
  );

  const handleSelectChange = useCallback(
    (name: string, value: string) => {
      setForm((prev) => ({
        ...prev,
        [name]: name === 'userType' ? value : value ? Number(value) : undefined,
      }));
    },
    [setForm]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value, type } = e.target;
      setForm((prev) => ({
        ...prev,
        [name]: type === 'number' ? (value ? Number(value) : 0) : value,
      }));
    },
    [setForm]
  );
  
  return {
    form,
    selectedSimulator,
    categoryVersions: categoryVersions as CategoryVersion[],
    circuitVersions: circuitVersions as CircuitVersion[],
    loading,
    handleSimulatorChange,
    handleSelectChange,
    handleInputChange,
  };
}