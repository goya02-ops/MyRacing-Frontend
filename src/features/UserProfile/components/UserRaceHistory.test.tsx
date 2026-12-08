import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { UserRaceHistory } from './UserRaceHistory.tsx';

const sampleResults = [
  {
    id: 1,
    registrationDateTime: '2026-11-18T12:00:00.000Z',
    startPosition: 6,
    finishPosition: 2,
    race: { raceDateTime: '2026-11-19T20:00:00.000Z' },
  },
  {
    id: 2,
    registrationDateTime: '2026-11-25T12:00:00.000Z',
    startPosition: 3,
    finishPosition: 1,
    race: { raceDateTime: '2026-11-26T20:00:00.000Z' },
  },
];

describe('UserRaceHistory', () => {
  afterEach(() => cleanup());

  it('muestra estado vacío y enlace a explorar carreras cuando no hay resultados', () => {
    render(
      <MemoryRouter>
        <UserRaceHistory results={[]} />
      </MemoryRouter>
    );

    expect(
      screen.getByText(/aún no tenés resultados de carreras/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /explorar carreras/i })
    ).toHaveAttribute('href', '/');
  });

  it('muestra estadísticas, telemetría de la carrera activa y permite navegar en la timeline', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <UserRaceHistory
          results={sampleResults}
          stats={{ totalRaces: 2, victories: 1, podiums: 2 }}
        />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { name: /historial de carreras/i })
    ).toBeInTheDocument();
    expect(screen.getByText('P6')).toBeInTheDocument();
    expect(screen.getByText('P2')).toBeInTheDocument();
    expect(screen.getByText('▲ +4')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Siguiente carrera' }));

    expect(screen.getByText('P3')).toBeInTheDocument();
    expect(screen.getByText('P1')).toBeInTheDocument();
    expect(screen.getByText('▲ +2')).toBeInTheDocument();
  });

  it('muestra "—" cuando las posiciones son nulas o pendientes', () => {
    render(
      <MemoryRouter>
        <UserRaceHistory
          results={[
            {
              id: 3,
              registrationDateTime: '2026-12-01T12:00:00.000Z',
              startPosition: null,
              finishPosition: null,
              race: { raceDateTime: '2026-12-02T20:00:00.000Z' },
            },
          ]}
        />
      </MemoryRouter>
    );

    expect(screen.getAllByText('—')).toHaveLength(2);
    expect(screen.queryByText(/^P$/)).not.toBeInTheDocument();
  });
});
