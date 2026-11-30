import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';

import InformativeCard from './InformativeCard';
import { Combination, Race } from '../../../types/entities';

// BE #59: la lectura pública por combinación ya no incluye `raceUsers`.
// El contador no debe romper el render cuando el campo viene ausente.
const combination = {
  categoryVersion: {
    category: { denomination: 'Categoria Test' },
    simulator: { name: 'Simulador Test' },
  },
  circuitVersion: {
    circuit: { denomination: 'Circuito Test' },
  },
} as unknown as Combination;

const countdown = { days: 0, hours: 1, minutes: 2, seconds: 3 };

const raceWithoutUsers = {
  id: 1,
  raceDateTime: new Date(Date.now() + 86_400_000).toISOString(),
  registrationDeadline: new Date(Date.now() + 3_600_000).toISOString(),
  combination: { id: 1 },
} as unknown as Race;

describe('InformativeCard (BE #59)', () => {
  afterEach(() => {
    cleanup();
  });

  it('renderiza sin raceUsers (la lectura pública ya no los incluye)', () => {
    render(
      <InformativeCard
        selectedCombination={combination}
        nextRace={raceWithoutUsers}
        countdown={countdown}
      />,
    );

    expect(screen.getByText(/Registro cierra en:/)).toBeTruthy();
  });
});
