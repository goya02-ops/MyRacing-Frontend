import { lazy, Suspense, useMemo } from 'react';
import Button from '@mui/material/Button';
import { RiArrowLeftFill } from '@remixicon/react';

import { CategoryHeroCarousel } from '../components/CategoryHeroCarousel.tsx';
import { SimulatorArcSelector } from '../components/SimulatorArcSelector.tsx';
import { CombinationCard } from '../components/CombinationCard.tsx';
import Spinner from '../../../components/Spinner.tsx';

import { useAvailableRacesState } from '../hooks/useAvailableRacesState.ts';
import { ProtectedRoute } from '../../../components/ProtectedRoute.tsx';
import { groupCombinationsByCategory } from '../utils/categoryGroups.ts';
import { buildSimulatorGroups } from '../utils/simulatorGroups.ts';

const RaceList = lazy(() => import('../components/RaceList.tsx'));
const InformativeCard = lazy(() => import('../components/InformativeCard.tsx'));

export default function AvailableRaces() {
  const {
    loading,
    isLoadingRaces,
    selectedSimulator,
    setSelectedSimulator,
    selectedCombination,
    setSelectedCombination,
    allCombinations,
    simulatorsWithRaces,
    filteredCombinations,
    nextRaces,
    pastRaces,
    countdown,
    clearCombination,
    resetSelection,
  } = useAvailableRacesState();

  const simulatorGroups = useMemo(
    () => buildSimulatorGroups(simulatorsWithRaces, allCombinations),
    [simulatorsWithRaces, allCombinations],
  );

  const categoryGroups = useMemo(
    () => groupCombinationsByCategory(filteredCombinations),
    [filteredCombinations],
  );

  if (loading) {
    return (
      <section className="mx-auto max-w-7xl px-4 pt-28 pb-12 sm:px-6 lg:px-8 min-h-screen flex items-center justify-center">
        <Spinner>Cargando combinaciones...</Spinner>
      </section>
    );
  }

  if (!selectedSimulator) {
    return (
      <SimulatorArcSelector
        groups={simulatorGroups}
        onSelectSimulator={setSelectedSimulator}
      />
    );
  }

  if (!selectedCombination) {
    return (
      <CategoryHeroCarousel
        groups={categoryGroups}
        simulatorName={selectedSimulator.name}
        onBackToSimulators={resetSelection}
        onSelectCombination={setSelectedCombination}
      />
    );
  }

  const nextRace = nextRaces.length > 0 ? nextRaces[0] : null;

  return (
    <section className="mx-auto max-w-7xl px-4 pt-24 pb-28 sm:pb-24 sm:px-6 lg:px-8 min-h-screen">
      <header className="flex items-center justify-between mb-8">
        <Button
          variant="outlined"
          startIcon={<RiArrowLeftFill size={18} />}
          onClick={clearCombination}
        >
          Volver
        </Button>
        <h2 className="font-heading text-3xl font-bold text-white text-center flex-1">
          CARRERAS DISPONIBLES
        </h2>
      </header>

      <ProtectedRoute>
        <Suspense fallback={<Spinner>Cargando detalles...</Spinner>}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <InformativeCard
              selectedCombination={selectedCombination}
              nextRace={nextRace}
              countdown={countdown}
            />
            <div className="lg:col-span-1">
              <CombinationCard
                combination={selectedCombination}
                nextRace={nextRace}
              />
            </div>
            <div className="lg:col-span-3">
              <RaceList
                nextRaces={nextRaces}
                pastRaces={pastRaces}
                isLoadingRaces={isLoadingRaces}
              />
            </div>
          </div>
        </Suspense>
      </ProtectedRoute>
    </section>
  );
}
