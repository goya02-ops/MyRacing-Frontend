import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { RiArrowLeftSLine, RiArrowRightSLine } from '@remixicon/react';

export interface ProfileRaceResult {
  readonly id?: number;
  readonly registrationDateTime: string | Date;
  readonly startPosition?: number | null;
  readonly finishPosition?: number | null;
  readonly race?: { raceDateTime?: string | Date } | null;
}

interface UserRaceHistoryProps {
  readonly results: readonly ProfileRaceResult[];
  readonly stats?: {
    readonly totalRaces: number;
    readonly victories: number;
    readonly podiums: number;
  };
}

const MAX_VISIBLE_DOTS = 5;

function formatShortDate(value: string | Date | undefined): string {
  if (!value) {
    return 'N/A';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'N/A';
  }
  return date.toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
  });
}

function getVisibleWindow(total: number, activeIndex: number) {
  if (total <= MAX_VISIBLE_DOTS) {
    return { start: 0, end: total };
  }
  const half = Math.floor(MAX_VISIBLE_DOTS / 2);
  const maxStart = total - MAX_VISIBLE_DOTS;
  const start = Math.max(0, Math.min(activeIndex - half, maxStart));
  return { start, end: start + MAX_VISIBLE_DOTS };
}

function hasValidPosition(value: number | null | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

function getDeltaBadge(
  startPosition: number | null | undefined,
  finishPosition: number | null | undefined
) {
  if (!hasValidPosition(startPosition) || !hasValidPosition(finishPosition)) {
    return null;
  }
  const delta = startPosition - finishPosition;
  if (delta > 0) {
    return { text: `▲ +${delta}`, toneClass: 'text-emerald-400' };
  }
  if (delta < 0) {
    return { text: `▼ ${delta}`, toneClass: 'text-rose-400' };
  }
  return { text: '=', toneClass: 'text-[#DAD2C8]' };
}

export const UserRaceHistory: React.FC<UserRaceHistoryProps> = ({
  results,
  stats,
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const count = results.length;
  const safeIndex = count > 0 ? Math.min(selectedIndex, count - 1) : 0;
  const activeRace = count > 0 ? results[safeIndex] : null;

  const { start, end } = getVisibleWindow(count, safeIndex);
  const visibleItems = results.slice(start, end);

  const goPrev = () => {
    setSelectedIndex((prev) => Math.max(0, prev - 1));
  };

  const goNext = () => {
    setSelectedIndex((prev) => Math.min(count - 1, prev + 1));
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goPrev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goNext();
    }
  };

  const summary = stats ?? {
    totalRaces: count,
    victories: results.filter((r) => r.finishPosition === 1).length,
    podiums: results.filter(
      (r) => hasValidPosition(r.finishPosition) && r.finishPosition <= 3
    ).length,
  };

  const delta = activeRace
    ? getDeltaBadge(activeRace.startPosition, activeRace.finishPosition)
    : null;

  return (
    <section
      aria-label="Historial de carreras"
      onKeyDown={handleKeyDown}
      className="rounded-2xl border border-white/15 bg-[#080A0F]/85 backdrop-blur-md p-6 sm:p-7 shadow-2xl flex flex-col justify-between"
    >
      <div>
        <h2 className="font-heading text-3xl sm:text-4xl font-bold uppercase tracking-tight text-white leading-[0.95]">
          Historial de Carreras
        </h2>

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-center font-poppins">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-[#DAD2C8]/75">
              Carreras
            </p>
            <p className="text-base font-bold text-white tabular-nums">
              {summary.totalRaces}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-[#DAD2C8]/75">
              Victorias
            </p>
            <p className="text-base font-bold text-[#F6BB20] tabular-nums">
              {summary.victories}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-[#DAD2C8]/75">
              Podios
            </p>
            <p className="text-base font-bold text-white tabular-nums">
              {summary.podiums}
            </p>
          </div>
        </div>
      </div>

      {!activeRace ? (
        <div className="py-10 text-center font-poppins">
          <p className="text-sm text-[#DAD2C8]">
            Aún no tenés resultados de carreras registrados.
          </p>
          <Link
            to="/"
            className="mt-4 inline-flex items-center justify-center rounded-md bg-[#DAD2C8] hover:bg-white px-4 py-2 text-xs font-semibold text-black transition-colors"
          >
            Explorar carreras
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {/* Línea de tiempo interactiva */}
          <div>
            <div className="relative flex items-center justify-between px-3 py-4">
              <div
                aria-hidden="true"
                className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] bg-white/80"
              />

              {visibleItems.map((item, offset) => {
                const actualIndex = start + offset;
                const isActive = actualIndex === safeIndex;
                const raceDate = formatShortDate(
                  item.race?.raceDateTime ?? item.registrationDateTime
                );

                return (
                  <div
                    key={item.id ?? actualIndex}
                    className="relative z-10 flex flex-col items-center"
                  >
                    {isActive && (
                      <span className="absolute -top-6 whitespace-nowrap font-poppins text-xs font-medium text-[#DAD2C8] tabular-nums">
                        {raceDate}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedIndex(actualIndex)}
                      aria-label={`Carrera ${actualIndex + 1} (${raceDate})`}
                      aria-pressed={isActive}
                      className={`h-3.5 w-3.5 rounded-full transition-[transform,background-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6BB20] ${
                        isActive
                          ? 'scale-125 bg-[#F6BB20] ring-4 ring-[#F6BB20]/25'
                          : 'bg-white hover:scale-110 hover:bg-[#DAD2C8]'
                      }`}
                    />
                  </div>
                );
              })}
            </div>

            {count > 1 && (
              <div className="mt-2 flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={safeIndex === 0}
                  aria-label="Carrera anterior"
                  className="h-8 w-8 rounded-full border border-white/25 bg-white/5 hover:bg-white/15 disabled:opacity-35 disabled:pointer-events-none text-white flex items-center justify-center transition-colors"
                >
                  <RiArrowLeftSLine className="h-4 w-4" />
                </button>
                <span className="font-poppins text-xs text-[#DAD2C8] tabular-nums">
                  {String(safeIndex + 1).padStart(2, '0')} /{' '}
                  {String(count).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={goNext}
                  disabled={safeIndex === count - 1}
                  aria-label="Siguiente carrera"
                  className="h-8 w-8 rounded-full border border-white/25 bg-white/5 hover:bg-white/15 disabled:opacity-35 disabled:pointer-events-none text-white flex items-center justify-center transition-colors"
                >
                  <RiArrowRightSLine className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {/* Telemetría de la carrera seleccionada */}
          <div className="grid grid-cols-3 gap-3 border-t border-white/15 pt-4 font-poppins">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-[#DAD2C8]/75">
                Pos. Salida
              </p>
              <p className="mt-0.5 text-lg font-bold text-white tabular-nums">
                {hasValidPosition(activeRace.startPosition)
                  ? `P${activeRace.startPosition}`
                  : '—'}
              </p>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-wider text-[#DAD2C8]/75">
                Pos. Llegada
              </p>
              <div className="mt-0.5 flex items-baseline gap-1.5">
                <p className="text-lg font-bold text-white tabular-nums">
                  {hasValidPosition(activeRace.finishPosition)
                    ? `P${activeRace.finishPosition}`
                    : '—'}
                </p>
                {delta && (
                  <span className={`text-xs font-semibold ${delta.toneClass}`}>
                    {delta.text}
                  </span>
                )}
              </div>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-wider text-[#DAD2C8]/75">
                Registro
              </p>
              <p className="mt-0.5 text-sm font-medium text-[#DAD2C8] tabular-nums">
                {formatShortDate(activeRace.registrationDateTime)}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
