import { RiCalendarEventFill, RiTimeLine, RiUserFill } from '@remixicon/react';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Divider from '@mui/material/Divider';
import { Race, User } from '../../../types/entities.ts';
import { useRaceInscription } from '../hooks/useRaceInscription';

type Props = {
  race: Race;
  user: User | null;
};

export function RaceListItem({ race, user }: Props) {
  const now = new Date();
  const isPast = new Date(race.raceDateTime) < now;

  // Incondicional (Rules of Hooks): el hook tolera user/race nulos.
  const { loading, success, handleInscription } = useRaceInscription(user, race);

  return (
    <Card variant="glass" component="li" key={race.id} className="p-6">
        <div className="mt-2 flex flex-col gap-3">
          <div className="flex items-center space-x-1.5">
            <RiTimeLine className="size-5 text-gray-500" />
            <p className="text-sm text-gray-300">
              Cierre inscripción:{' '}
              {new Date(race.registrationDeadline).toLocaleString()}
            </p>
          </div>

          <div className="flex items-center space-x-1.5">
            <RiCalendarEventFill className="size-5 text-gray-500" />
            <p className="text-sm text-gray-300">
              Carrera: {new Date(race.raceDateTime).toLocaleString()}
            </p>
          </div>

          {!isPast && (
            <div className="flex items-center space-x-1.5">
              <RiUserFill className="size-5 text-gray-500" />
              <p className="text-sm text-gray-400">
                {race.registeredCount ?? 0} inscriptos
              </p>
            </div>
          )}
        </div>

        <Divider />
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">ID: {race.id}</p>
          {isPast ? (
            <Button variant="outlined">Ver historial</Button>
          ) : !user ? (
            <Button variant="contained" disabled>
              Iniciar sesión para inscribirse
            </Button>
          ) : (
            <Button
              variant="contained"
              onClick={() => handleInscription()}
              disabled={loading || success}
            >
              {loading
                ? 'Inscribiendo...'
                : success
                ? 'Inscripto ✅'
                : 'Inscribirse'}
            </Button>
          )}
        </div>
    </Card>
  );
}
