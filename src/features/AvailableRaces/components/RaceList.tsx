import { useState } from 'react';
import Card from '@mui/material/Card';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import { Race } from '../../../types/entities.ts';
import { useUser } from '../../../context/UserContext.tsx';
import { RaceListItem } from './RaceListItem.tsx';
import Spinner from '../../../components/Spinner.tsx';

type Props = {
  nextRaces: Race[];
  pastRaces: Race[];
  isLoadingRaces: boolean;
};

export default function RaceList({
  nextRaces,
  pastRaces,
  isLoadingRaces,
}: Readonly<Props>) {
  const { user } = useUser();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');

  const tabs = [
    { key: 'upcoming' as const, label: 'Próximas', data: nextRaces },
    { key: 'past' as const, label: 'Pasadas', data: pastRaces },
  ];

  const currentTab = tabs.find((t) => t.key === activeTab) ?? tabs[0];

  return (
    <Card variant="glass" sx={{ p: 0, overflow: 'hidden' }}>
      <div className="p-6">
        <h3 className="text-lg font-semibold text-gray-50">Carreras</h3>
        <p className="text-sm text-gray-400">
          Consultá las próximas y las que ya finalizaron
        </p>
      </div>

      <Tabs
        value={activeTab}
        onChange={(_e, nextValue: 'upcoming' | 'past') =>
          setActiveTab(nextValue)
        }
        sx={{ px: 3, bgcolor: '#111827' }}
      >
        {tabs.map((tab) => (
          <Tab
            key={tab.key}
            value={tab.key}
            label={
              <div className="flex items-center space-x-2">
                <span>{tab.label}</span>
                <span className="hidden rounded-md bg-[#090E1A] px-2 py-0.5 text-xs font-semibold tabular-nums ring-1 ring-inset ring-gray-700 sm:inline-block">
                  {isLoadingRaces ? 0 : tab.data.length}
                </span>
              </div>
            }
          />
        ))}
      </Tabs>

      <ul
        role="list"
        className="rounded-b-md bg-gray-950 max-h-96 overflow-y-auto custom-scroll"
      >
        {isLoadingRaces ? (
          <div className="flex justify-center items-center h-48">
            <Spinner>Cargando carreras...</Spinner>
          </div>
        ) : (
          <div className="space-y-4 px-6 pb-6 pt-6">
            {currentTab.data.length === 0 && (
              <p className="text-sm text-gray-400">
                No hay carreras {currentTab.label.toLowerCase()}.
              </p>
            )}
            {currentTab.data.map((race) => (
              <RaceListItem key={race.id} race={race} user={user} />
            ))}
          </div>
        )}
      </ul>
    </Card>
  );
}
