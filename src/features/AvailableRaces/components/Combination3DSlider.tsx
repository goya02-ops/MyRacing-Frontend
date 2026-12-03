import { useRef, useState } from 'react';
import { RiArrowLeftSLine, RiArrowRightSLine } from '@remixicon/react';
import type { Combination } from '../../../types/entities.ts';
import {
  getCircuitName,
  getSimulatorName,
} from '../../../utils/combination/getters.ts';
import { COMBINATION_USER_TYPE_LABELS } from '../../../utils/combination/userType.ts';

type Props = {
  categoryName: string;
  combinations: Combination[];
  onSelectCombination: (combination: Combination) => void;
  onActiveIndexChange?: (index: number) => void;
};

/**
 * Calcula el desplazamiento circular más corto de una tarjeta respecto al índice activo.
 */
function getRelativeOffset(
  index: number,
  activeIndex: number,
  total: number,
): number {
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

function getCardTransformStyle(
  offset: number,
  reducedMotion: boolean,
): React.CSSProperties {
  if (offset === 0) {
    return {
      transform: 'translateX(0%) translateZ(0px) scale(1) rotateY(0deg)',
      zIndex: 30,
      opacity: 1,
    };
  }

  const absOffset = Math.abs(offset);
  if (absOffset > 2) {
    return {
      transform: `translateX(${offset > 0 ? 110 : -110}%) scale(0.6)`,
      zIndex: 1,
      opacity: 0,
      pointerEvents: 'none',
    };
  }

  const sign = offset > 0 ? 1 : -1;
  if (reducedMotion) {
    return {
      transform: `translateX(${sign * absOffset * 42}%) scale(${absOffset === 1 ? 0.86 : 0.74})`,
      zIndex: absOffset === 1 ? 20 : 10,
      opacity: absOffset === 1 ? 0.85 : 0.55,
    };
  }

  if (absOffset === 1) {
    return {
      transform: `translateX(${sign * 48}%) translateZ(-80px) scale(0.84) rotateY(${-sign * 20}deg)`,
      zIndex: 20,
      opacity: 0.92,
    };
  }

  return {
    transform: `translateX(${sign * 84}%) translateZ(-150px) scale(0.7) rotateY(${-sign * 32}deg)`,
    zIndex: 10,
    opacity: 0.65,
  };
}

/**
 * Slider 3D en abanico horizontal para las combinaciones de una categoría.
 * La tarjeta protagonista usa el formato claro #F5F3FF (formatoTarjeta.png) y
 * las laterales van oscurecidas/atenuadas en perspectiva 3D.
 */
export function Combination3DSlider({
  categoryName,
  combinations,
  onSelectCombination,
  onActiveIndexChange,
}: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const pointerStartX = useRef<number | null>(null);
  const didDragRef = useRef(false);

  const count = combinations.length;
  const safeIndex = count > 0 ? Math.min(activeIndex, count - 1) : 0;

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const updateActiveIndex = (nextIndex: number) => {
    setActiveIndex(nextIndex);
    onActiveIndexChange?.(nextIndex);
  };

  const goPrev = () => {
    if (count <= 1) return;
    updateActiveIndex((safeIndex - 1 + count) % count);
  };

  const goNext = () => {
    if (count <= 1) return;
    updateActiveIndex((safeIndex + 1) % count);
  };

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

  const handleCardClick = (index: number, combination: Combination) => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }

    if (index === safeIndex) {
      onSelectCombination(combination);
    } else {
      updateActiveIndex(index);
    }
  };

  if (count === 0) {
    return null;
  }

  const stageAlignmentClass =
    count === 1
      ? 'w-[210px] sm:w-[230px] justify-start'
      : count === 2
        ? 'w-[290px] sm:w-[320px] justify-start'
        : 'w-full max-w-[360px] lg:ml-6 justify-center';

  const controlsWidthClass =
    count === 2
      ? 'w-[290px] sm:w-[320px]'
      : 'w-full max-w-[360px] lg:ml-6';

  return (
    <div className="mt-4 flex flex-col items-center lg:items-start">
      <div
        data-testid="combination-3d-stage"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerFinish}
        onPointerCancel={() => {
          pointerStartX.current = null;
        }}
        style={{ touchAction: 'pan-y' }}
        className={`cards-3d-stage relative h-[300px] sm:h-[324px] flex items-center overflow-visible select-none ${stageAlignmentClass}`}
      >
        {combinations.map((combination, index) => {
          const offset = getRelativeOffset(index, safeIndex, count);
          const isActive = offset === 0;
          const isHidden = Math.abs(offset) > 2;
          const isPremium = combination.userType === 'premium';
          const typeLabel =
            COMBINATION_USER_TYPE_LABELS[combination.userType].toUpperCase();

          return (
            <button
              key={combination.id ?? index}
              type="button"
              data-active={isActive ? 'true' : 'false'}
              aria-hidden={isHidden ? true : undefined}
              tabIndex={isHidden ? -1 : 0}
              onClick={() => handleCardClick(index, combination)}
              style={getCardTransformStyle(offset, prefersReducedMotion)}
              className={`card-3d-item absolute w-[210px] sm:w-[230px] aspect-[3/4] rounded-[24px] p-5 flex flex-col justify-between text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 ${
                isActive
                  ? 'bg-[#F5F3FF] text-[#120F24] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.75)] ring-1 ring-white/80 cursor-pointer active:scale-[0.985]'
                  : 'bg-gray-900/90 text-white/75 border border-white/15 backdrop-blur-md shadow-xl brightness-90 cursor-pointer hover:brightness-100'
              }`}
            >
              <span className="sr-only">{categoryName} en </span>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-poppins text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                      isActive
                        ? isPremium
                          ? 'bg-amber-500/15 text-amber-800 border-amber-500/35'
                          : 'bg-[#120F24]/10 text-[#120F24] border-[#120F24]/15'
                        : isPremium
                          ? 'bg-amber-400/15 text-amber-300 border-amber-400/25'
                          : 'bg-white/10 text-white/80 border-white/15'
                    }`}
                  >
                    {typeLabel}
                  </span>

                  {isActive && (
                    <span className="font-poppins text-[10px] font-semibold uppercase tracking-wider text-orange-600">
                      Ingresar →
                    </span>
                  )}
                </div>

                <p className="mt-3 font-heading text-2xl sm:text-[27px] font-bold uppercase leading-[0.98] tracking-tight line-clamp-3">
                  {getCircuitName(combination)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 items-end font-poppins text-[11px] leading-snug tabular-nums">
                <div className="min-w-0">
                  <p className="font-bold uppercase truncate">
                    {getSimulatorName(combination)}
                  </p>
                  <p className={isActive ? 'text-[#120F24]/80' : 'text-white/65'}>
                    {combination.lapsNumber} VUELTAS
                  </p>
                  <p className={isActive ? 'text-[#120F24]/80' : 'text-white/65'}>
                    {combination.obligatoryStopsQuantity} PARADA(S)
                  </p>
                </div>

                <div className="text-right">
                  <p className="font-bold uppercase">HASTA</p>
                  <p className={isActive ? 'text-[#120F24]/80' : 'text-white/65'}>
                    {new Date(combination.dateTo).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {count > 1 && (
        <div
          className={`mt-3 flex items-center justify-center gap-3 ${controlsWidthClass}`}
        >
          <button
            type="button"
            onClick={goPrev}
            aria-label="Combinación anterior"
            className="w-8 h-8 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white flex items-center justify-center transition-colors active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
          >
            <RiArrowLeftSLine className="h-4 w-4" />
          </button>

          <span className="font-poppins text-xs font-medium text-white/80 tabular-nums">
            {safeIndex + 1} / {count}
          </span>

          <button
            type="button"
            onClick={goNext}
            aria-label="Siguiente combinación"
            className="w-8 h-8 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white flex items-center justify-center transition-colors active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
          >
            <RiArrowRightSLine className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
