import { useRef } from 'react';
import type React from 'react';

export const DRAG_THRESHOLD_PX = 12;
export const SWIPE_THRESHOLD_PX = 40;

type UseSwipeNavigationParams = {
  count: number;
  onNext: () => void;
  onPrev: () => void;
};

/**
 * Calcula el desplazamiento circular más corto respecto al índice activo.
 */
export function getCircularOffset(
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

/**
 * Hook de navegación horizontal por swipe/drag con Pointer Events.
 */
export function useSwipeNavigation({
  count,
  onNext,
  onPrev,
}: UseSwipeNavigationParams) {
  const pointerStartX = useRef<number | null>(null);
  const didDragRef = useRef(false);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (count <= 1) return;
    pointerStartX.current = event.clientX;
    didDragRef.current = false;
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    if (Math.abs(event.clientX - pointerStartX.current) > DRAG_THRESHOLD_PX) {
      didDragRef.current = true;
    }
  };

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const deltaX = event.clientX - pointerStartX.current;
    pointerStartX.current = null;

    if (Math.abs(deltaX) > SWIPE_THRESHOLD_PX) {
      didDragRef.current = true;
      if (deltaX < 0) {
        onNext();
      } else {
        onPrev();
      }
    }
  };

  const onPointerCancel = () => {
    pointerStartX.current = null;
  };

  const consumeDidDrag = (): boolean => {
    if (!didDragRef.current) return false;
    didDragRef.current = false;
    return true;
  };

  return {
    swipeHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
    },
    consumeDidDrag,
  };
}
