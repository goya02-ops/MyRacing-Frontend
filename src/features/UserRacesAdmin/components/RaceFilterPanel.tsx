import { RiCloseLine } from '@remixicon/react';
import { useUserRacesFilter } from '../../../context/UserRacesFilterContext.tsx';
import { AdminFormBox } from '../../AdminDashboard/components/AdminFormBox';

export default function RaceFilterPanel() {
  const {
    minFinishPosition,
    setMinFinishPosition,
    raceDateFrom,
    setRaceDateFrom,
  } = useUserRacesFilter();

  return (
    <AdminFormBox className="mb-6 flex flex-col gap-4 sm:flex-row">
      <div className="flex-1">
        <label
          htmlFor="race-filter-max-pos"
          className="mb-1.5 block font-sans text-xs font-medium text-[#D6CEC2]"
        >
          Posición Máx.
        </label>
        <select
          id="race-filter-max-pos"
          value={minFinishPosition}
          onChange={(e) =>
            setMinFinishPosition(
              e.target.value === '' ? '' : Number(e.target.value)
            )
          }
          style={{ backgroundImage: 'none' }}
          className="w-full rounded-lg border border-[#1F1D1A] bg-[#0A0A09] py-2 pl-3 pr-8 font-sans text-sm text-white [color-scheme:dark] transition-colors focus-visible:border-[#F6BB20] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6BB20]/40"
        >
          <option value="">Todas</option>
          <option value={1}>Ganadores (Puesto 1)</option>
          <option value={3}>Podio (Puesto ≤ 3)</option>
          <option value={10}>Top 10 (Puesto ≤ 10)</option>
        </select>
      </div>

      <div className="flex-1">
        <label
          htmlFor="race-filter-date-from"
          className="mb-1.5 block font-sans text-xs font-medium text-[#D6CEC2]"
        >
          Carreras desde (Fecha)
        </label>
        <div className="relative">
          <input
            id="race-filter-date-from"
            type="date"
            value={raceDateFrom}
            onChange={(e) => setRaceDateFrom(e.target.value)}
            className="w-full rounded-lg border border-[#1F1D1A] bg-[#0A0A09] py-2 pl-3 pr-8 font-sans text-sm text-white transition-colors [color-scheme:dark] focus-visible:border-[#F6BB20] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6BB20]/40"
          />
          {raceDateFrom && (
            <button
              type="button"
              onClick={() => setRaceDateFrom('')}
              className="absolute right-0 top-0 flex h-full w-8 items-center justify-center rounded-r-lg text-[#B8AFA4] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6BB20]"
              aria-label="Limpiar filtro de fecha"
            >
              <RiCloseLine size={16} />
            </button>
          )}
        </div>
      </div>
    </AdminFormBox>
  );
}
