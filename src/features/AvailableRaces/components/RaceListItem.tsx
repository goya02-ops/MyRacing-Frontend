import {
  RiCalendarEventLine,
  RiCheckLine,
  RiTimeLine,
  RiUserLine,
} from '@remixicon/react';
import Button from '@mui/material/Button';
import { Race, User } from '../../../types/entities.ts';
import { useRaceInscription } from '../hooks/useRaceInscription';

type Props = {
  readonly race: Race;
  readonly user: User | null;
  readonly isRegistered?: boolean;
};

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('es-AR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function RaceListItem({
  race,
  user,
  isRegistered = false,
}: Readonly<Props>) {
  const now = new Date();
  const isPast = new Date(race.raceDateTime) < now;

  // Incondicional (Rules of Hooks): el hook tolera user/race nulos.
  const { loading, success, handleInscription } = useRaceInscription(user, race);
  const enrolled = isRegistered || success;

  let actionLabel = 'Inscribirse';
  if (loading) {
    actionLabel = 'Inscribiendo...';
  } else if (enrolled) {
    actionLabel = 'Inscripto';
  }

  return (
    <li className="px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:bg-white/[0.02] transition-colors">
      <div className="space-y-1.5 font-poppins">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-white">
            <RiCalendarEventLine
              size={16}
              className="text-[#F6BB20] shrink-0"
              aria-hidden="true"
            />
            <span>{formatDateTime(race.raceDateTime)}</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#DAD2C8]/70">
          <span className="inline-flex items-center gap-1.5">
            <RiTimeLine size={14} aria-hidden="true" />
            <span>Cierre: {formatDateTime(race.registrationDeadline)}</span>
          </span>

          {!isPast && (
            <span className="inline-flex items-center gap-1.5">
              <RiUserLine size={14} aria-hidden="true" />
              <span>{race.registeredCount ?? 0} inscriptos</span>
            </span>
          )}
        </div>
      </div>

      <div className="shrink-0">
        {isPast ? (
          <span className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-3 py-1 font-poppins text-xs font-medium text-[#DAD2C8]/65">
            Finalizada
          </span>
        ) : !user ? (
          <Button variant="outlined" size="small" disabled>
            Iniciar sesión para inscribirse
          </Button>
        ) : (
          <Button
            variant={enrolled ? 'contained' : 'outlined'}
            size="small"
            loading={loading}
            startIcon={
              enrolled ? <RiCheckLine size={16} aria-hidden="true" /> : undefined
            }
            aria-pressed={enrolled || undefined}
            onClick={() => handleInscription()}
            disabled={loading || enrolled}
            sx={
              enrolled
                ? {
                    backgroundColor: 'rgba(246, 187, 32, 0.16)',
                    color: '#F6BB20',
                    border: '1px solid rgba(246, 187, 32, 0.6)',
                    fontWeight: 600,
                    '&.Mui-disabled': {
                      backgroundColor: 'rgba(246, 187, 32, 0.16)',
                      color: '#F6BB20',
                      border: '1px solid rgba(246, 187, 32, 0.6)',
                    },
                  }
                : {
                    borderColor: 'rgba(246, 187, 32, 0.45)',
                    color: '#F6BB20',
                    '&:hover': {
                      borderColor: '#F6BB20',
                      backgroundColor: 'rgba(246, 187, 32, 0.08)',
                    },
                  }
            }
          >
            {actionLabel}
          </Button>
        )}
      </div>
    </li>
  );
}
