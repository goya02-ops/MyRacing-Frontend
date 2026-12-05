import { lazy } from 'react';
import {
  RiGamepadLine,
  RiMapPin2Line,
  RiTeamLine,
} from '@remixicon/react';
import { Combination, Race } from '../../../types/entities.ts';

const Spinner = lazy(() => import('../../../components/Spinner.tsx'));

type Props = {
  readonly selectedCombination: Combination;
  readonly nextRace: Race | null;
  readonly countdown: {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  } | null;
};

function padUnit(value: number): string {
  return String(value).padStart(2, '0');
}

export default function InformativeCard({
  selectedCombination,
  nextRace,
  countdown,
}: Readonly<Props>) {
  const categoryName =
    selectedCombination.categoryVersion?.category?.denomination;
  const simulatorName = selectedCombination.categoryVersion?.simulator?.name;
  const circuitName =
    selectedCombination.circuitVersion?.circuit?.denomination;

  return (
    <div className="h-full rounded-2xl border border-white/15 bg-[#090B10]/75 backdrop-blur-md p-6 sm:p-8 flex flex-col justify-between shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_12px_36px_rgba(0,0,0,0.45)]">
      <div>
        <div className="w-9 h-[2px] bg-[#F6BB20] mb-4" />
        <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight text-white leading-[0.96]">
          {categoryName}
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 font-poppins text-sm sm:text-base text-[#DAD2C8]">
          {circuitName && (
            <span className="inline-flex items-center gap-1.5">
              <RiMapPin2Line
                size={18}
                className="text-[#F6BB20]"
                aria-hidden="true"
              />
              <span>{circuitName}</span>
            </span>
          )}
          {simulatorName && (
            <span className="inline-flex items-center gap-1.5 text-[#DAD2C8]/80">
              <RiGamepadLine
                size={18}
                className="text-[#DAD2C8]/70"
                aria-hidden="true"
              />
              <span>{simulatorName}</span>
            </span>
          )}
        </div>
      </div>

      {nextRace ? (
        <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div>
            <p className="font-poppins text-xs font-medium uppercase tracking-wider text-[#DAD2C8]/75 mb-2">
              Cierre de inscripción
            </p>
            {!countdown ? (
              <Spinner />
            ) : (
              <div className="flex items-baseline gap-2.5 font-heading text-3xl sm:text-4xl font-bold text-white tabular-nums tracking-tight">
                <span>
                  {countdown.days}
                  <span className="text-base font-poppins font-medium text-[#DAD2C8]/65 ml-0.5">
                    d
                  </span>
                </span>
                <span className="text-white/30">:</span>
                <span>
                  {padUnit(countdown.hours)}
                  <span className="text-base font-poppins font-medium text-[#DAD2C8]/65 ml-0.5">
                    h
                  </span>
                </span>
                <span className="text-white/30">:</span>
                <span>
                  {padUnit(countdown.minutes)}
                  <span className="text-base font-poppins font-medium text-[#DAD2C8]/65 ml-0.5">
                    m
                  </span>
                </span>
                <span className="text-white/30">:</span>
                <span>
                  {padUnit(countdown.seconds)}
                  <span className="text-base font-poppins font-medium text-[#DAD2C8]/65 ml-0.5">
                    s
                  </span>
                </span>
              </div>
            )}
          </div>

          <div className="inline-flex items-center gap-2.5 self-start sm:self-end rounded-xl border border-white/15 bg-white/5 px-4 py-2.5">
            <RiTeamLine
              size={20}
              className="text-white"
              aria-hidden="true"
            />
            <div className="flex items-baseline gap-1.5 font-poppins">
              <span className="font-heading text-2xl font-bold text-white tabular-nums leading-none">
                {nextRace.registeredCount ?? 0}
              </span>
              <span className="text-xs text-[#DAD2C8]/75">inscriptos</span>
            </div>
          </div>
        </div>
      ) : (
        <p className="mt-8 pt-6 border-t border-white/10 font-poppins text-sm text-[#DAD2C8]/70">
          No hay una próxima carrera programada para esta combinación.
        </p>
      )}
    </div>
  );
}
