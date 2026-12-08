import { lazy, Suspense, useMemo } from 'react';
import { RiArrowLeftSLine } from '@remixicon/react';

import { CategoryHeroCarousel } from '../components/CategoryHeroCarousel.tsx';
import { SimulatorArcSelector } from '../components/SimulatorArcSelector.tsx';
import { CombinationCard } from '../components/CombinationCard.tsx';
import Spinner from '../../../components/Spinner.tsx';

import { useAvailableRacesState } from '../hooks/useAvailableRacesState.ts';
import { ProtectedRoute } from '../../../components/ProtectedRoute.tsx';
import { groupCombinationsByCategory } from '../utils/categoryGroups.ts';
import { buildSimulatorGroups } from '../utils/simulatorGroups.ts';
import {
  CIRCUIT_FALLBACK_GRADIENTS,
  resolveCategoryImage,
} from '../utils/circuitImages.ts';
import {
  getCategoryName,
  getSimulatorName,
} from '../../../utils/combination/getters.ts';

const RaceList = lazy(() => import('../components/RaceList.tsx'));
const InformativeCard = lazy(() => import('../components/InformativeCard.tsx'));

export default function AvailableRaces() {
  const {
    loading,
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
      <section className="min-h-screen w-full flex items-center justify-center bg-[#050505] px-4">
        <Spinner>Cargando combinaciones...</Spinner>
      </section>
    );
  }

  if (!selectedSimulator) {
    return (
      <SimulatorArcSelector
        groups={simulatorGroups}
        initialSimulatorId={lastSimulatorId}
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
  const categoryBgUrl = resolveCategoryImage({
    denomination: getCategoryName(selectedCombination),
    abbreviation:
      selectedCombination.categoryVersion?.category?.abbreviation?.trim() ?? '',
  });

  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-[#050608]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      >
        {categoryBgUrl ? (
          <img
            src={categoryBgUrl}
            alt=""
            className="h-full w-full object-cover object-center"
          />
        ) : (
          <div
            className="h-full w-full"
            style={{ backgroundImage: CIRCUIT_FALLBACK_GRADIENTS[0] }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#050608]/80 via-[#050608]/70 to-[#050608]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050608]/85 via-[#050608]/45 to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-24 pb-10 sm:pb-24 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={clearCombination}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/50 hover:bg-black/70 backdrop-blur-md px-3.5 py-2 font-poppins text-xs font-medium text-white/90 transition-colors active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6BB20]"
          >
            <RiArrowLeftSLine aria-hidden="true" className="h-4 w-4" />
            <span>Volver</span>
            <span className="hidden sm:inline text-white/55">
              · {getSimulatorName(selectedCombination)}
            </span>
          </button>
        </div>

        <ProtectedRoute>
          <Suspense
            fallback={
              <div className="flex min-h-[50vh] w-full items-center justify-center rounded-2xl border border-[#1F1D1A] bg-[#050505]">
                <Spinner>Cargando detalles...</Spinner>
              </div>
            }
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7">
                <InformativeCard
                  selectedCombination={selectedCombination}
                  nextRace={nextRace}
                  countdown={countdown}
                />
              </div>
              <div className="lg:col-span-5">
                <CombinationCard
                  combination={selectedCombination}
                  nextRace={nextRace}
                  isRegistered={Boolean(
                    nextRace?.id && registeredRaceIds.has(nextRace.id),
                  )}
                />
              </div>
              <div className="lg:col-span-12">
                <RaceList
                  nextRaces={nextRaces}
                  pastRaces={pastRaces}
                  isLoadingRaces={isLoadingRaces}
                  registeredRaceIds={registeredRaceIds}
                />
              </div>
            </div>
          </Suspense>
        </ProtectedRoute>
      </div>
    </section>
  );
}
