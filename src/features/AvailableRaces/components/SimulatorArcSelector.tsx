import { useCallback, useEffect, useRef, useState } from 'react';
import { RiArrowLeftSLine, RiArrowRightSLine } from '@remixicon/react';
import type { Simulator } from '../../../types/entities.ts';
import type { SimulatorGroup } from '../utils/simulatorGroups.ts';
import {
  getSimulatorMonogram,
  resolveSimulatorBackground,
  resolveSimulatorImage,
  SIMULATOR_FALLBACK_GRADIENTS,
} from '../utils/simulatorImages.ts';

type Props = {
  groups: SimulatorGroup[];
  onSelectSimulator: (simulator: Simulator) => void;
};

function getArcOffset(index: number, activeIndex: number, total: number): number {
  if (total <= 1) return 0;
  if (total === 2) {
    return index === activeIndex ? 0 : 1;
  }

  let diff = index - activeIndex;
  const half = total / 2;
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
}

function getArcOpacity(absOffset: number): number {
  if (absOffset === 0) return 1;
  if (absOffset === 1) return 0.92;
  if (absOffset === 2) return 0.72;
  if (absOffset === 3) return 0.45;
  return 0.25;
}

/**
 * Selector inicial de simuladores en arco semicircular sobre fondo obsidiana,
 * inspirado en el diseño orbital "Gather here".
 */
export function SimulatorArcSelector({ groups, onSelectSimulator }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const pointerStartX = useRef<number | null>(null);
  const didDragRef = useRef(false);

  const count = groups.length;
  const safeIndex = count > 0 ? Math.min(activeIndex, count - 1) : 0;
  const activeGroup = count > 0 ? groups[safeIndex] : null;

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const goNext = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => {
      const current = Math.min(prev, count - 1);
      return (current + 1) % count;
    });
  }, [count]);

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => {
      const current = Math.min(prev, count - 1);
      return (current - 1 + count) % count;
    });
  }, [count]);

  useEffect(() => {
    if (count === 0) return;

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
      } else if (event.key === 'Enter' && activeGroup) {
        if (target?.tagName === 'BUTTON' || target?.tagName === 'A') {
          return;
        }
        event.preventDefault();
        onSelectSimulator(activeGroup.simulator);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeGroup, count, goNext, goPrev, onSelectSimulator]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (count <= 1) return;
    pointerStartX.current = event.clientX;
    didDragRef.current = false;
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    if (Math.abs(event.clientX - pointerStartX.current) > 12) {
      didDragRef.current = true;
    }
  };

  const handlePointerFinish = (event: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const deltaX = event.clientX - pointerStartX.current;
    pointerStartX.current = null;

    if (Math.abs(deltaX) > 40) {
      didDragRef.current = true;
      if (deltaX < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  const handleCardClick = (index: number, simulator: Simulator) => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }

    if (index === safeIndex) {
      onSelectSimulator(simulator);
    } else {
      setActiveIndex(index);
    }
  };

  const stepDeg = count <= 3 ? 26 : count <= 5 ? 23 : 19;
  const activeBgUrl = activeGroup
    ? resolveSimulatorBackground(activeGroup.simulator.name)
    : null;

  return (
    <section className="relative w-full min-h-[100dvh] overflow-hidden bg-[#050608] flex flex-col justify-center">
      <h1 className="sr-only">Carreras Disponibles</h1>

      {/* Fondo atmosférico opcional de un auto del simulador activo */}
      {activeGroup && activeBgUrl && (
        <div
          key={`bg-${activeGroup.simulator.id ?? activeGroup.simulator.name}`}
          className="hero-bg-enter pointer-events-none absolute inset-0 z-0"
        >
          <img
            data-testid="simulator-arc-bg"
            src={activeBgUrl}
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover object-center opacity-45"
          />
        </div>
      )}

      {/* Viñeta radial y vertical para mantener el clima oscuro y alto contraste */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage: activeBgUrl
            ? 'radial-gradient(circle at 50% 42%, rgba(5, 6, 8, 0.35) 0%, rgba(5, 6, 8, 0.85) 74%, #050608 100%), linear-gradient(to bottom, rgba(5, 6, 8, 0.78) 0%, rgba(5, 6, 8, 0.25) 45%, rgba(5, 6, 8, 0.92) 100%)'
            : 'radial-gradient(circle at 50% 34%, rgba(255, 255, 255, 0.06), transparent 58%)',
        }}
      />

      {!activeGroup ? (
        <div className="relative z-10 flex flex-col items-center justify-center text-center px-6 py-24">
          <p className="font-poppins text-lg text-gray-300">
            No hay combinaciones vigentes.
          </p>
        </div>
      ) : (
        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-8 pt-24 pb-28 sm:pb-24 flex flex-col items-center justify-center">
          {/* Escenario del arco orbital + contenido centrado interior */}
          <div
            data-testid="simulator-arc-stage"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerFinish}
            onPointerCancel={() => {
              pointerStartX.current = null;
            }}
            style={{ touchAction: 'pan-y' }}
            className="relative w-full h-[390px] sm:h-[440px] flex flex-col items-center justify-end select-none [--arc-r:170px] sm:[--arc-r:275px] lg:[--arc-r:340px]"
          >
            {/* Tarjetas en arco en la mitad superior */}
            <div className="absolute top-2 sm:top-4 left-1/2 -translate-x-1/2 w-[82px] h-[82px] sm:w-[104px] sm:h-[104px]">
              {groups.map((group, index) => {
                const offset = getArcOffset(index, safeIndex, count);
                const absOffset = Math.abs(offset);
                const isActive = offset === 0;
                const isHidden = absOffset > 4;

                const angleDeg = offset * stepDeg;
                const rad = (angleDeg * Math.PI) / 180;
                const sx = Math.sin(rad);
                const cy = 1 - Math.cos(rad);
                const scale = isActive
                  ? 1.08
                  : Math.max(0.76, 1 - absOffset * 0.07);
                const opacity = isHidden ? 0 : getArcOpacity(absOffset);

                const imageUrl = resolveSimulatorImage(group.simulator.name);
                const fallbackGradient =
                  SIMULATOR_FALLBACK_GRADIENTS[
                    (group.simulator.id ?? index) %
                      SIMULATOR_FALLBACK_GRADIENTS.length
                  ];
                const monogram = getSimulatorMonogram(group.simulator.name);

                return (
                  <button
                    key={group.simulator.id ?? group.simulator.name}
                    type="button"
                    data-active={isActive ? 'true' : 'false'}
                    aria-label={group.simulator.name}
                    aria-hidden={isHidden ? true : undefined}
                    tabIndex={isHidden ? -1 : 0}
                    onClick={() => handleCardClick(index, group.simulator)}
                    style={{
                      transform: prefersReducedMotion
                        ? `translateX(${offset * 112}%) scale(${isActive ? 1.06 : 0.9})`
                        : `translate(calc(${sx.toFixed(4)} * var(--arc-r)), calc(${cy.toFixed(4)} * var(--arc-r))) rotate(${angleDeg}deg) scale(${scale})`,
                      opacity,
                      zIndex: 30 - absOffset,
                      pointerEvents: isHidden ? 'none' : 'auto',
                      transition: prefersReducedMotion
                        ? 'opacity 180ms ease'
                        : 'transform 420ms cubic-bezier(0.23, 1, 0.32, 1), opacity 300ms ease',
                    }}
                    className={`absolute inset-0 rounded-[20px] sm:rounded-[22px] overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                      isActive
                        ? 'ring-2 ring-white/85 shadow-[0_18px_45px_rgba(255,255,255,0.14)]'
                        : 'ring-1 ring-white/15 hover:ring-white/40'
                    }`}
                  >
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={group.simulator.name}
                        className="h-full w-full object-cover object-center"
                      />
                    ) : (
                      <div
                        className="h-full w-full flex items-center justify-center"
                        style={{ backgroundImage: fallbackGradient }}
                      >
                        <span className="font-heading text-2xl sm:text-3xl font-bold uppercase tracking-wider text-white/90">
                          {monogram}
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Flechas laterales translúcidas estilo pin */}
            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Simulador anterior"
                  className="hidden sm:flex absolute left-4 lg:left-10 top-[56%] -translate-y-1/2 z-30 w-11 h-11 rounded-full border border-white/15 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white items-center justify-center transition-colors active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <RiArrowLeftSLine className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Siguiente simulador"
                  className="hidden sm:flex absolute right-4 lg:right-10 top-[56%] -translate-y-1/2 z-30 w-11 h-11 rounded-full border border-white/15 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white items-center justify-center transition-colors active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <RiArrowRightSLine className="h-5 w-5" />
                </button>
              </>
            )}

            {/* Texto y CTA centrados dentro del arco */}
            <div className="relative z-20 flex flex-col items-center text-center max-w-md px-4">
              <p className="font-poppins text-[11px] font-medium uppercase tracking-[0.22em] text-white/55">
                Elegí tu simulador
              </p>

              <h2 className="mt-2 font-heading text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white leading-none">
                {activeGroup.simulator.name}
              </h2>

              <p className="mt-3 font-poppins text-xs sm:text-sm text-[#8E9299]">
                {activeGroup.categoriesCount}{' '}
                {activeGroup.categoriesCount === 1 ? 'categoría' : 'categorías'}{' '}
                · {activeGroup.combinationsCount}{' '}
                {activeGroup.combinationsCount === 1
                  ? 'combinación activa'
                  : 'combinaciones activas'}
              </p>

              <div className="mt-6 flex items-center gap-3">
                {count > 1 && (
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Simulador anterior"
                    className="sm:hidden w-9 h-9 rounded-full border border-white/20 bg-white/10 text-white flex items-center justify-center active:scale-[0.95]"
                  >
                    <RiArrowLeftSLine className="h-4 w-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onSelectSimulator(activeGroup.simulator)}
                  className="rounded-full bg-white hover:bg-gray-100 text-[#050608] font-poppins text-xs sm:text-sm font-semibold px-7 py-2.5 shadow-lg transition-transform duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                >
                  Ver carreras
                </button>

                {count > 1 && (
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Siguiente simulador"
                    className="sm:hidden w-9 h-9 rounded-full border border-white/20 bg-white/10 text-white flex items-center justify-center active:scale-[0.95]"
                  >
                    <RiArrowRightSLine className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
