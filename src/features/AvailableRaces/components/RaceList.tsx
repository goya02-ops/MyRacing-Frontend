import { useState } from 'react';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import { RiArrowLeftSLine, RiArrowRightSLine } from '@remixicon/react';
import { Race } from '../../../types/entities.ts';
import { useUser } from '../../../context/UserContext.tsx';
import { RaceListItem } from './RaceListItem.tsx';
import Spinner from '../../../components/Spinner.tsx';

type Props = {
  readonly nextRaces: Race[];
  readonly pastRaces: Race[];
  readonly isLoadingRaces: boolean;
  readonly registeredRaceIds?: ReadonlySet<number>;
};

export default function RaceList({
  nextRaces,
  pastRaces,
  isLoadingRaces,
  registeredRaceIds,
}: Readonly<Props>) {
  const { user } = useUser();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');
  const [slideIndex, setSlideIndex] = useState(0);

  const tabs = [
    { key: 'upcoming' as const, label: 'Próximas', data: nextRaces },
    { key: 'past' as const, label: 'Pasadas', data: pastRaces },
  ];

  const currentTab = tabs.find((t) => t.key === activeTab) ?? tabs[0];
  const totalRaces = currentTab.data.length;
  const safeIndex =
    totalRaces > 0 ? Math.min(slideIndex, totalRaces - 1) : 0;
  const currentRace = totalRaces > 0 ? currentTab.data[safeIndex] : null;

  const goPrev = () => {
    if (totalRaces <= 1) return;
    setSlideIndex((prev) => (prev - 1 + totalRaces) % totalRaces);
  };

  const goNext = () => {
    if (totalRaces <= 1) return;
    setSlideIndex((prev) => (prev + 1) % totalRaces);
  };

  const handleTabChange = (_e: unknown, nextValue: 'upcoming' | 'past') => {
    setActiveTab(nextValue);
    setSlideIndex(0);
  };

  return (
    <section className="rounded-2xl border border-white/10 bg-[#0B0D12]/85 backdrop-blur-md overflow-hidden shadow-[0_12px_36px_rgba(0,0,0,0.45)]">
      <div className="px-6 pt-5 pb-4">
        <h3 className="font-poppins text-base sm:text-lg font-semibold uppercase tracking-wider text-white">
          Calendario de carreras
        </h3>
        <p className="mt-0.5 font-poppins text-sm text-[#DAD2C8]/70">
          Consultá las próximas largadas y las que ya finalizaron
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-white/10 pr-4 sm:pr-6">
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          sx={{
            px: 3,
            '& .MuiTabs-indicator': { backgroundColor: '#F6BB20' },
            '& .MuiTab-root': {
              color: '#DAD2C8',
              fontFamily: 'Poppins, sans-serif',
              textTransform: 'none',
              fontWeight: 500,
            },
            '& .MuiTab-root.Mui-selected': {
              color: '#F6BB20',
              fontWeight: 600,
            },
          }}
        >
          {tabs.map((tab) => (
            <Tab
              key={tab.key}
              value={tab.key}
              label={
                <div className="flex items-center gap-2">
                  <span>{tab.label}</span>
                  <span className="rounded-md bg-white/5 px-2 py-0.5 text-xs font-semibold tabular-nums ring-1 ring-inset ring-white/15">
                    {isLoadingRaces ? 0 : tab.data.length}
                  </span>
                </div>
              }
            />
          ))}
        </Tabs>

        {!isLoadingRaces && totalRaces > 1 && (
          <div className="flex items-center gap-2 pl-4 sm:pl-0 py-2 sm:py-0">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Carrera anterior"
              className="w-8 h-8 rounded-full border border-white/25 bg-white/5 hover:bg-white/15 text-white flex items-center justify-center transition-colors active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6BB20]"
            >
              <RiArrowLeftSLine size={18} aria-hidden="true" />
            </button>
            <span className="font-heading text-sm font-bold text-[#DAD2C8] tabular-nums min-w-[3.25rem] text-center">
              {String(safeIndex + 1).padStart(2, '0')} /{' '}
              {String(totalRaces).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={goNext}
              aria-label="Siguiente carrera"
              className="w-8 h-8 rounded-full border border-white/25 bg-white/5 hover:bg-white/15 text-white flex items-center justify-center transition-colors active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6BB20]"
            >
              <RiArrowRightSLine size={18} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {isLoadingRaces ? (
        <div className="flex justify-center items-center h-28">
          <Spinner>Cargando carreras...</Spinner>
        </div>
      ) : !currentRace ? (
        <div className="px-6 py-8 text-center">
          <p className="font-poppins text-sm text-[#DAD2C8]/70">
            No hay carreras {currentTab.label.toLowerCase()}.
          </p>
        </div>
      ) : (
        <ul role="list">
          <RaceListItem
            key={currentRace.id}
            race={currentRace}
            user={user}
            isRegistered={Boolean(
              currentRace.id && registeredRaceIds?.has(currentRace.id),
            )}
          />
        </ul>
      )}
    </section>
  );
}
