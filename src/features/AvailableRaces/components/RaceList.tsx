import Card from '@mui/material/Card';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '../../../components/tremor/TremorComponents.tsx';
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
}: Props) {
  const { user } = useUser();

  const tabs = [
    { key: 'upcoming', label: 'Próximas', data: nextRaces },
    { key: 'past', label: 'Pasadas', data: pastRaces },
  ];

  return (
    <Card variant="glass" sx={{ p: 0, overflow: 'hidden' }}>
      <div className="p-6">
        <h3 className="text-lg font-semibold text-gray-50">Carreras</h3>
        <p className="text-sm text-gray-400">
          Consultá las próximas y las que ya finalizaron
        </p>
      </div>

      <Tabs defaultValue="upcoming">
        <TabsList className="bg-gray-900 px-6">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.key} value={tab.key} className="group">
              <div className="sm:flex sm:items-center sm:space-x-2">
                <span className="group-data-[state=active]:text-gray-50">
                  {tab.label}
                </span>
                <span className="hidden rounded-md bg-[#090E1A] px-2 py-1 text-xs font-semibold tabular-nums ring-1 ring-inset ring-gray-700 group-data-[state=active]:text-gray-300 sm:block">
                  {isLoadingRaces ? 0 : tab.data.length}
                </span>
              </div>
            </TabsTrigger>
          ))}
        </TabsList>

        <ul
          role="list"
          className="rounded-b-md bg-gray-950 max-h-96 overflow-y-auto custom-scroll"
        >
          {isLoadingRaces ? (
            <div className="flex justify-center items-center h-48">
              <Spinner>Cargando carreras...</Spinner>
            </div>
          ) : (
            tabs.map((tab) => (
              <TabsContent
                key={tab.key}
                value={tab.key}
                className="space-y-4 px-6 pb-6 pt-6"
              >
                {tab.data.length === 0 && (
                  <p className="text-sm text-gray-400">
                    No hay carreras {tab.label.toLowerCase()}.
                  </p>
                )}
                {tab.data.map((race) => (
                  <RaceListItem key={race.id} race={race} user={user} />
                ))}
              </TabsContent>
            ))
          )}
        </ul>
      </Tabs>
    </Card>
  );
}
