import { RiArrowDownSLine, RiCloseLine } from '@remixicon/react';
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
        <label className="mb-1.5 block font-poppins text-xs font-medium text-[#DAD2C8]/70">
          Posición Máx.
        </label>
        <div className="relative">
          <select
            value={minFinishPosition}
            onChange={(e) =>
              setMinFinishPosition(
                e.target.value === '' ? '' : Number(e.target.value)
              )
            }
            className="w-full appearance-none rounded-lg border border-white/15 bg-black py-2 pl-3 pr-9 font-poppins text-sm text-white transition-colors focus:border-[#F6BB20] focus:outline-none"
          >
            <option value="">Todas</option>
            <option value={1}>Ganadores (Puesto 1)</option>
            <option value={3}>Podio (Puesto ≤ 3)</option>
            <option value={10}>Top 10 (Puesto ≤ 10)</option>
          </select>
          <RiArrowDownSLine
            size={16}
            className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#DAD2C8]/60"
          />
        </div>
      </div>

      <div className="flex-1">
        <label className="mb-1.5 block font-poppins text-xs font-medium text-[#DAD2C8]/70">
          Carreras desde (Fecha)
        </label>
        <div className="relative">
          <input
            type="date"
            value={raceDateFrom}
            onChange={(e) => setRaceDateFrom(e.target.value)}
            className="w-full rounded-lg border border-white/15 bg-black py-2 pl-3 pr-8 font-poppins text-sm text-white transition-colors [color-scheme:dark] focus:border-[#F6BB20] focus:outline-none"
          />
          {raceDateFrom && (
            <button
              type="button"
              onClick={() => setRaceDateFrom('')}
              className="absolute right-0 top-0 flex h-full w-8 items-center justify-center text-[#DAD2C8]/50 transition-colors hover:text-white"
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
