import { useCallback, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { Combination, Simulator } from '../../../types/entities';
import { useUser } from '../../../context/UserContext';
import { fetchMyRaceUsers } from '../../../services/raceUserService';
import { QUERY_KEYS } from '../../../utils/queryKeys';
import { toId } from '../../../utils/entityId';
import { useCurrentCombinations } from './useCurrentCombinations';
import { useCombinationRaces } from './useCombinationRaces';
import { useCountdown } from '../../../hooks/useCountdown';

const LAST_SIMULATOR_STORAGE_KEY = 'availableRaces:lastSimulatorId';

function parsePositiveId(value: string | null): number | null {
  if (!value) return null;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

function readStoredSimulatorId(): number | null {
  try {
    return parsePositiveId(
      sessionStorage.getItem(LAST_SIMULATOR_STORAGE_KEY),
    );
  } catch {
    return null;
  }
}

function writeStoredSimulatorId(simulatorId: number): void {
  try {
    sessionStorage.setItem(LAST_SIMULATOR_STORAGE_KEY, String(simulatorId));
  } catch {
    // sessionStorage no disponible en este entorno
  }
}

export function useAvailableRacesState() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useUser();

  const simulatorIdParam = parsePositiveId(searchParams.get('simulator'));
  const combinationIdParam = parsePositiveId(searchParams.get('combination'));

  const [lastSimulatorId, setLastSimulatorId] = useState<number | null>(
    () => simulatorIdParam ?? readStoredSimulatorId(),
  );

  // Carga de Combinaciones
  const { allCombinations, simulatorsWithRaces, isLoadingCombinations } =
    useCurrentCombinations();

  const selectedCombination = useMemo<Combination | null>(() => {
    if (!combinationIdParam) return null;
    return allCombinations.find((c) => c.id === combinationIdParam) ?? null;
  }, [allCombinations, combinationIdParam]);

  const selectedSimulator = useMemo<Simulator | null>(() => {
    if (simulatorIdParam) {
      const found = simulatorsWithRaces.find((s) => s.id === simulatorIdParam);
      if (found) return found;
    }
    return selectedCombination?.categoryVersion?.simulator ?? null;
  }, [simulatorsWithRaces, simulatorIdParam, selectedCombination]);

  // Carga de Carreras
  const { racesData, isLoadingRaces } = useCombinationRaces(
    selectedCombination?.id,
  );

  // Inscripciones actuales del usuario para marcar "Inscripto" tras recargar
  const { data: myRaceUsers = [] } = useQuery({
    queryKey: [QUERY_KEYS.MY_RACES, user?.id],
    queryFn: fetchMyRaceUsers,
    enabled: Boolean(user?.id && selectedCombination?.id),
    staleTime: 60 * 1000,
  });

  const registeredRaceIds = useMemo(() => {
    const ids = new Set<number>();
    for (const entry of myRaceUsers) {
      const id = toId(entry.race);
      if (typeof id === 'number' && Number.isInteger(id) && id > 0) {
        ids.add(id);
      }
    }
    return ids;
  }, [myRaceUsers]);

  // Lógica de filtrado
  const filteredCombinations = useMemo(() => {
    if (!selectedSimulator) return allCombinations;
    return allCombinations.filter(
      (c) => c.categoryVersion?.simulator?.id === selectedSimulator.id,
    );
  }, [allCombinations, selectedSimulator]);

  // Lógica de separación de carreras
  const { nextRaces, pastRaces } = useMemo(() => {
    const upcoming = racesData.nextRaces || [];
    const past = racesData.previousRaces || [];

    return { nextRaces: upcoming, pastRaces: past };
  }, [racesData]);

  // El countdown usa la primera carrera de la lista filtrada
  const countdown = useCountdown(
    nextRaces.length > 0 ? new Date(nextRaces[0].registrationDeadline) : null,
  );

  const setSelectedSimulator = useCallback(
    (simulator: Simulator | null) => {
      if (!simulator?.id) {
        setSearchParams({});
        return;
      }
      setLastSimulatorId(simulator.id);
      writeStoredSimulatorId(simulator.id);
      setSearchParams({ simulator: String(simulator.id) });
    },
    [setSearchParams],
  );

  const setSelectedCombination = useCallback(
    (combination: Combination | null) => {
      if (!combination?.id) {
        if (selectedSimulator?.id) {
          setSearchParams({ simulator: String(selectedSimulator.id) });
        } else {
          setSearchParams({});
        }
        return;
      }

      const simId =
        selectedSimulator?.id ?? combination.categoryVersion?.simulator?.id;
      if (simId) {
        setLastSimulatorId(simId);
        writeStoredSimulatorId(simId);
        setSearchParams({
          simulator: String(simId),
          combination: String(combination.id),
        });
      } else {
        setSearchParams({ combination: String(combination.id) });
      }
    },
    [selectedSimulator, setSearchParams],
  );

  const clearCombination = useCallback(() => {
    const simId = selectedSimulator?.id ?? simulatorIdParam;
    if (simId) {
      setSearchParams({ simulator: String(simId) });
    } else {
      setSearchParams({});
    }
  }, [selectedSimulator, simulatorIdParam, setSearchParams]);

  const resetSelection = useCallback(() => {
    const rememberedId = selectedSimulator?.id ?? simulatorIdParam;
    if (rememberedId) {
      setLastSimulatorId(rememberedId);
      writeStoredSimulatorId(rememberedId);
    }
    setSearchParams({});
  }, [selectedSimulator, simulatorIdParam, setSearchParams]);

  return {
    loading: isLoadingCombinations,
    isLoadingRaces,
    selectedSimulator,
    lastSimulatorId,
    setSelectedSimulator,
    selectedCombination,
    setSelectedCombination,
    allCombinations,
    simulatorsWithRaces,
    filteredCombinations,
    nextRaces,
    pastRaces,
    registeredRaceIds,
    countdown,
    clearCombination,
    resetSelection,
  };
}
