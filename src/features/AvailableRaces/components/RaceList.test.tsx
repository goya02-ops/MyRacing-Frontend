import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RaceList from './RaceList';
import { Race, User } from '../../../types/entities';

vi.mock('../../../context/UserContext.tsx', () => ({
  useUser: () => ({ user: { id: 1, userName: 'piloto' } as User }),
}));

vi.mock('../hooks/useRaceInscription', () => ({
  useRaceInscription: () => ({
    loading: false,
    success: false,
    handleInscription: vi.fn(),
  }),
}));

const makeRace = (id: number, count: number): Race =>
  ({
    id,
    raceDateTime: new Date(Date.now() + id * 86_400_000).toISOString(),
    registrationDeadline: new Date(Date.now() + id * 3_600_000).toISOString(),
    registeredCount: count,
    combination: { id: 3 },
  }) as unknown as Race;

describe('RaceList', () => {
  afterEach(() => {
    cleanup();
  });

  it('muestra una carrera por vez y navega lateralmente con < y >', async () => {
    render(
      <RaceList
        nextRaces={[makeRace(1, 5), makeRace(2, 12)]}
        pastRaces={[makeRace(3, 8), makeRace(4, 9)]}
        isLoadingRaces={false}
      />
    );

    expect(screen.getByText('5 inscriptos')).toBeInTheDocument();
    expect(screen.queryByText('12 inscriptos')).not.toBeInTheDocument();
    expect(screen.getByText('01 / 02')).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole('button', { name: 'Siguiente carrera' })
    );

    expect(screen.getByText('12 inscriptos')).toBeInTheDocument();
    expect(screen.queryByText('5 inscriptos')).not.toBeInTheDocument();
    expect(screen.getByText('02 / 02')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('tab', { name: /pasadas/i }));
    expect(screen.getByText('01 / 02')).toBeInTheDocument();
  });
});
