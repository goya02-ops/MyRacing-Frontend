import { vi } from 'vitest';
import type {
  Circuit,
  Combination,
  CombinationUserType,
} from '../../types/entities';
import { combinationFixture, simulatorFixture } from './combinationAdmin';

export function makeAvailableCombination(
  id: number,
  circuitName: string,
  userType: CombinationUserType,
  simulatorName: string,
): Combination {
  const simulator = simulatorFixture(1, simulatorName);
  const base = combinationFixture({ id, userType, lapsNumber: 22 });

  return {
    ...base,
    dateTo: '2026-12-31T00:00:00.000Z',
    categoryVersion: {
      id: id * 10,
      status: 'active',
      simulator,
    },
    circuitVersion: {
      id: id * 10,
      status: 'active',
      simulator,
      circuit: {
        id: id * 100,
        denomination: circuitName,
        abbreviation: circuitName.slice(0, 3).toUpperCase(),
        description: '',
      } as Circuit,
    },
  };
}

export function mockReducedMotion(): void {
  vi.spyOn(window, 'matchMedia').mockReturnValue({
    matches: true,
    media: '(prefers-reduced-motion: reduce)',
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  } as unknown as MediaQueryList);
}
