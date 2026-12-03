import { useCallback, useEffect, useMemo, useState } from 'react';
import { RiArrowLeftSLine, RiArrowRightSLine } from '@remixicon/react';
import type { Combination } from '../../../types/entities.ts';
import type { CategoryGroup } from '../utils/categoryGroups.ts';
import {
  CIRCUIT_FALLBACK_GRADIENTS,
  resolveCategoryCircuitImage,
  resolveCombinationCircuitImage,
} from '../utils/circuitImages.ts';
import { Combination3DSlider } from './Combination3DSlider.tsx';

type Props = {
  groups: CategoryGroup[];
  simulatorName?: string;
  onBackToSimulators?: () => void;
  onSelectCombination: (combination: Combination) => void;
};

function resolveActiveCategoryImageUrl(
  activeGroup: CategoryGroup | null,
  safeIndex: number,
): string | null {
  if (!activeGroup) return null;
  const firstCombination = activeGroup.combinations[0] ?? null;
  if (firstCombination) {
    return resolveCombinationCircuitImage(firstCombination, safeIndex);
  }
  return resolveCategoryCircuitImage(activeGroup, safeIndex);
}

/**
 * Hero carrusel a pantalla completa agrupado por categoría con avance manual,
 * fondos de circuitos y slider 3D de combinaciones en la categoría activa.
 */
export function CategoryHeroCarousel({
  groups,
  simulatorName,
  onBackToSimulators,
  onSelectCombination,
}: Readonly<Props>) {
  const [activeIndex, setActiveIndex] = useState(0);

  const safeIndex =
    groups.length > 0 ? Math.min(activeIndex, groups.length - 1) : 0;
  const activeGroup = groups.length > 0 ? groups[safeIndex] : null;

  const goNext = useCallback(() => {
    if (groups.length <= 1) return;
    setActiveIndex((prev) => {
      const current = Math.min(prev, groups.length - 1);
      return (current + 1) % groups.length;
    });
  }, [groups.length]);

  const goPrev = useCallback(() => {
    if (groups.length <= 1) return;
    setActiveIndex((prev) => {
      const current = Math.min(prev, groups.length - 1);
      return (current - 1 + groups.length) % groups.length;
    });
  }, [groups.length]);

  const goToIndex = (index: number) => {
    if (index < 0 || index >= groups.length) return;
    setActiveIndex(index);
  };

  useEffect(() => {
    if (groups.length <= 1) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goNext, goPrev, groups.length]);

  const upcomingCategories = useMemo(() => {
    if (groups.length <= 1) return [];
    return Array.from({ length: groups.length - 1 }, (_, offset) => {
      const index = (safeIndex + 1 + offset) % groups.length;
      return { group: groups[index], index };
    });
  }, [groups, safeIndex]);

  const progressRatio = groups.length > 0 ? (safeIndex + 1) / groups.length : 0;
  const activeImageUrl = resolveActiveCategoryImageUrl(activeGroup, safeIndex);
  const activeGradient =
    CIRCUIT_FALLBACK_GRADIENTS[
      (activeGroup?.id ?? safeIndex) % CIRCUIT_FALLBACK_GRADIENTS.length
    ];

  return (
    <section className="relative w-full min-h-[100dvh] overflow-hidden bg-gray-950 flex flex-col justify-between">
      {/* Barra superior fina de progreso */}
      {groups.length > 0 && (
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 right-0 z-30 h-[2px] bg-white/15"
        >
          <div
            className="h-full bg-orange-500 origin-left transition-transform duration-300 ease-out"
            style={{ transform: `scaleX(${progressRatio})` }}
          />
        </div>
      )}

      {/* Fondo full-bleed de circuito de la categoría activa (solo cambia con la categoría) */}
      {activeGroup ? (
        <div
          key={activeGroup.key}
          className="hero-bg-enter absolute inset-0 z-0"
        >
          {activeImageUrl ? (
            <img
              src={activeImageUrl}
              alt={activeGroup.denomination}
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div
              className="h-full w-full relative"
              style={{ backgroundImage: activeGradient }}
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(125deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, transparent 1px, transparent 36px)',
                }}
              />
            </div>
          )}
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0"
          style={{ backgroundImage: CIRCUIT_FALLBACK_GRADIENTS[0] }}
        />
      )}

      {/* Capas de contraste para garantizar legibilidad sobre cualquier foto */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-r from-gray-950/90 via-gray-950/60 to-gray-950/25"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-b from-black/65 via-transparent to-black/80"
      />

      {/* Contenido principal */}
      <div className="relative z-10 flex-1 mx-auto w-full max-w-[1640px] px-5 sm:px-8 lg:px-14 xl:px-20 pt-28 pb-28 sm:pb-24 flex flex-col justify-end gap-6">
        <h1 className="sr-only">Carreras Disponibles</h1>

        {onBackToSimulators && (
          <div className="mb-auto">
            <button
              type="button"
              onClick={onBackToSimulators}
              aria-label="Volver a simuladores"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/45 hover:bg-black/65 backdrop-blur-md px-3.5 py-1.5 font-poppins text-xs font-medium text-white/90 transition-colors active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
            >
              <RiArrowLeftSLine aria-hidden="true" className="h-4 w-4" />
              <span>Simuladores</span>
              {simulatorName && (
                <span className="text-white/55">· {simulatorName}</span>
              )}
            </button>
          </div>
        )}

        {/* Cuerpo del hero */}
        {!activeGroup ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-16">
            <p className="text-lg text-gray-300">
              No hay combinaciones vigentes.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end flex-1">
            {/* Columna izquierda: categoría activa + lista de combinaciones */}
            <div
              key={activeGroup.key}
              className="hero-content-enter lg:col-span-5 flex flex-col justify-end"
            >
              <div className="w-9 h-[2px] bg-white/90 mb-3" />

              <p className="font-poppins text-xs sm:text-sm font-medium uppercase tracking-[0.16em] text-gray-200/85">
                {[
                  activeGroup.abbreviation || null,
                  activeGroup.simulators.join(' / '),
                  `${activeGroup.combinations.length} ${
                    activeGroup.combinations.length === 1
                      ? 'combinación'
                      : 'combinaciones'
                  }`,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>

              <h2 className="mt-1.5 font-heading text-4xl sm:text-5xl xl:text-6xl font-bold uppercase tracking-tight text-white leading-[0.95] drop-shadow-sm">
                {activeGroup.denomination}
              </h2>

              <div className="mt-5">
                <p className="font-poppins text-[11px] font-medium uppercase tracking-[0.18em] text-white/65 mb-1">
                  Combinaciones en esta categoría
                </p>

                <Combination3DSlider
                  key={activeGroup.key}
                  categoryName={activeGroup.denomination}
                  combinations={activeGroup.combinations}
                  onSelectCombination={onSelectCombination}
                />
              </div>
            </div>

            {/* Columna derecha: cola de categorías + controles inferiores */}
            {groups.length > 1 && (
              <div className="lg:col-span-6 lg:col-start-7 flex flex-col justify-end lg:items-end gap-5 min-w-0">
                <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory hero-scroll max-w-full lg:justify-end">
                  {upcomingCategories.map(({ group, index }) => {
                    const firstCombination = group.combinations[0] ?? null;
                    const cardImageUrl = firstCombination
                      ? resolveCombinationCircuitImage(firstCombination, index)
                      : resolveCategoryCircuitImage(group, index);
                    const cardGradient =
                      CIRCUIT_FALLBACK_GRADIENTS[
                        (group.id ?? index) % CIRCUIT_FALLBACK_GRADIENTS.length
                      ];
                    const combCount = group.combinations.length;

                    return (
                      <button
                        key={group.key}
                        type="button"
                        onClick={() => goToIndex(index)}
                        aria-label={`Ver categoría ${group.denomination}`}
                        className="group relative shrink-0 snap-start w-[150px] sm:w-[170px] xl:w-[185px] aspect-[3/4] rounded-2xl overflow-hidden border border-white/20 shadow-2xl text-left transition-transform duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
                      >
                        {cardImageUrl ? (
                          <img
                            src={cardImageUrl}
                            alt={group.denomination}
                            className="hero-card-media absolute inset-0 h-full w-full object-cover object-center"
                          />
                        ) : (
                          <div
                            className="hero-card-media absolute inset-0 h-full w-full"
                            style={{ backgroundImage: cardGradient }}
                          />
                        )}

                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent"
                        />

                        <span className="absolute top-3 right-3 rounded-full bg-black/55 backdrop-blur-sm border border-white/15 px-2 py-0.5 text-[10px] font-medium text-white/90 tabular-nums">
                          {combCount} comb.
                        </span>

                        <div className="absolute inset-x-0 bottom-0 p-3.5">
                          <div className="w-4 h-[2px] bg-white/80 mb-1.5" />
                          <p className="text-[11px] text-white/75 truncate">
                            {group.abbreviation || group.simulators.join(' / ')}
                          </p>
                          <p className="mt-0.5 font-heading text-lg font-bold uppercase leading-tight text-white line-clamp-2">
                            {group.denomination}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Controles inferiores: flechas, barra de progreso y contador */}
                <div className="flex items-center gap-4 w-full lg:max-w-[580px]">
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Categoría anterior"
                      className="w-11 h-11 rounded-full border border-white/30 bg-white/5 hover:bg-white/15 backdrop-blur-sm text-white flex items-center justify-center transition-colors active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
                    >
                      <RiArrowLeftSLine className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Siguiente categoría"
                      className="w-11 h-11 rounded-full border border-white/30 bg-white/5 hover:bg-white/15 backdrop-blur-sm text-white flex items-center justify-center transition-colors active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
                    >
                      <RiArrowRightSLine className="h-5 w-5" />
                    </button>
                  </div>

                  <div
                    aria-hidden="true"
                    className="flex-1 h-[2px] bg-white/25 rounded-full overflow-hidden"
                  >
                    <div
                      className="h-full bg-orange-500 origin-left transition-transform duration-300 ease-out"
                      style={{ transform: `scaleX(${progressRatio})` }}
                    />
                  </div>

                  <div className="flex items-baseline gap-1 shrink-0 tabular-nums">
                    <span className="font-heading text-4xl sm:text-5xl font-bold text-white leading-none">
                      {String(safeIndex + 1).padStart(2, '0')}
                    </span>
                    <span className="text-xs text-white/55 font-sans">
                      / {String(groups.length).padStart(2, '0')}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
