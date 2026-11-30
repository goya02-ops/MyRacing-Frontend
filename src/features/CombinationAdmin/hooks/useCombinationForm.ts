import { useQuery } from '@tanstack/react-query';
import { fetchSimulatorWithVersions } from '../../../services/simulatorService.ts'; 
import {
  Combination,
  CategoryVersion,
  CircuitVersion,
} from '../../../types/entities.ts';
import { useState, useCallback, useMemo } from 'react';
import { QUERY_KEYS } from '../../../utils/queryKeys';
import { toId } from '../../../utils/entityId.ts';

interface UseCombinationFormProps {
  initial: Combination;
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

const fetchSimulatorDetails = fetchSimulatorWithVersions;


export function useCombinationForm({
  initial,
}: UseCombinationFormProps): UseCombinationFormReturn {
    
  const initialSimulatorId = useMemo(() => {
    if (initial.id && initial.categoryVersion && typeof initial.categoryVersion === 'object') {
        const sim = initial.categoryVersion.simulator;
        return typeof sim === 'object' ? sim.id : sim;
    }
    return undefined;
  }, [initial]);
  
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
    queryFn: () => fetchSimulatorDetails(selectedSimulator!), 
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