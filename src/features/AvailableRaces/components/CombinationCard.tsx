import Button from '@mui/material/Button';
import {
  RiCalendarEventLine,
  RiCheckLine,
  RiFlag2Line,
  RiSteering2Line,
} from '@remixicon/react';
import { StatusChip } from '../../../components/ui/StatusChip.tsx';
import { Combination, Race } from '../../../types/entities.ts';
import { COMBINATION_USER_TYPE_LABELS } from '../../../utils/combination/userType.ts';
import { useUser } from '../../../context/UserContext.tsx';
import { useRaceInscription } from '../hooks/useRaceInscription.ts';

type Props = {
  readonly combination: Combination;
  readonly nextRace: Race | null;
  readonly isRegistered?: boolean;
};

function formatRaceDate(value?: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString('es-AR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function CombinationCard({
  combination,
  nextRace,
  isRegistered = false,
}: Readonly<Props>) {
  const { user } = useUser();

  const canInscribe = !!user && !!nextRace;
  // Incondicional (Rules of Hooks): el hook tolera user/race nulos.
  const { loading, success, handleInscription } = useRaceInscription(
    user,
    nextRace
  );
  const enrolled = canInscribe && (isRegistered || success);

  const nextRaceLabel = formatRaceDate(nextRace?.raceDateTime);
  const validUntil = new Date(combination.dateTo).toLocaleDateString('es-AR');

  let buttonLabel = 'Inscribirse';
  if (!canInscribe) {
    buttonLabel = 'Iniciar sesión para inscribirse';
  } else if (loading) {
    buttonLabel = 'Inscribiendo...';
  } else if (enrolled) {
    buttonLabel = 'Inscripto';
  }

  return (
    <section className="h-full rounded-2xl border border-white/15 bg-[#0B0D14]/88 backdrop-blur-md p-6 sm:p-7 flex flex-col justify-between shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_12px_36px_rgba(0,0,0,0.45)]">
      <div>
        <div className="flex items-center justify-between gap-2 mb-5">
          <StatusChip
            statusVariant={
              combination.userType === 'premium' ? 'warning' : 'success'
            }
            label={COMBINATION_USER_TYPE_LABELS[
              combination.userType
            ].toUpperCase()}
            sx={
              combination.userType === 'premium'
                ? undefined
                : {
                    color: '#FFFFFF',
                    borderColor: 'rgba(255, 255, 255, 0.55)',
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  }
            }
          />
          <span className="font-poppins text-xs text-[#DAD2C8]/65">
            Hasta {validUntil}
          </span>
        </div>

        <h2 className="font-poppins text-base sm:text-lg font-semibold uppercase tracking-wider text-[#F6BB20] mb-1">
          Próxima carrera
        </h2>
        <p className="font-poppins text-sm text-[#DAD2C8] mb-5 flex items-center gap-2">
          <RiCalendarEventLine
            size={16}
            className="text-[#DAD2C8]/70 shrink-0"
            aria-hidden="true"
          />
          <span>{nextRaceLabel ?? 'Sin horario confirmado'}</span>
        </p>

        <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-5 mb-6">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <div className="flex items-center gap-1.5 text-[#DAD2C8]/70 font-poppins text-xs font-semibold">
              <RiFlag2Line size={14} aria-hidden="true" />
              <span>Distancia</span>
            </div>
            <p className="mt-1 font-heading text-xl font-bold text-white tabular-nums">
              {combination.lapsNumber} vueltas
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <div className="flex items-center gap-1.5 text-[#DAD2C8]/70 font-poppins text-xs font-semibold">
              <RiSteering2Line size={14} aria-hidden="true" />
              <span>Boxes</span>
            </div>
            <p className="mt-1 font-heading text-xl font-bold text-white tabular-nums">
              {combination.obligatoryStopsQuantity}{' '}
              {combination.obligatoryStopsQuantity === 1
                ? 'parada'
                : 'paradas'}
            </p>
          </div>
        </div>
      </div>

      {nextRace && (
        <Button
          variant="contained"
          fullWidth
          loading={loading}
          startIcon={
            enrolled ? <RiCheckLine size={18} aria-hidden="true" /> : undefined
          }
          aria-pressed={enrolled || undefined}
          onClick={() => canInscribe && handleInscription()}
          disabled={loading || enrolled || !canInscribe}
          sx={
            enrolled
              ? {
                  py: 1.35,
                  fontWeight: 700,
                  letterSpacing: '0.03em',
                  backgroundColor: 'rgba(246, 187, 32, 0.16)',
                  color: '#F6BB20',
                  border: '1px solid rgba(246, 187, 32, 0.65)',
                  '&.Mui-disabled': {
                    backgroundColor: 'rgba(246, 187, 32, 0.16)',
                    color: '#F6BB20',
                    border: '1px solid rgba(246, 187, 32, 0.65)',
                  },
                }
              : {
                  py: 1.35,
                  fontWeight: 700,
                  letterSpacing: '0.03em',
                  backgroundColor: '#F6BB20',
                  color: '#050608',
                  '&:hover': {
                    backgroundColor: '#F8CB4C',
                  },
                }
          }
        >
          {buttonLabel}
        </Button>
      )}
    </section>
  );
}
