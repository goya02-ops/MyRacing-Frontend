import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Divider from '@mui/material/Divider';
import { StatusChip } from '../../../components/ui/StatusChip.tsx';
import { Combination, Race } from '../../../types/entities.ts';
import {
  getCategoryName,
  getCircuitName,
  getSimulatorName,
} from '../../../utils/combination/getters.ts';
import { COMBINATION_USER_TYPE_LABELS } from '../../../utils/combination/userType.ts';
import { useUser } from '../../../context/UserContext.tsx';
import { useRaceInscription } from '../hooks/useRaceInscription.ts';

type Props = {
  combination: Combination;
  nextRace: Race | null;
};

export function CombinationCard({ combination, nextRace }: Props) {
  const { user } = useUser();

  const canInscribe = !!user && !!nextRace;
  // Incondicional (Rules of Hooks): el hook tolera user/race nulos.
  const { loading, success, handleInscription } = useRaceInscription(
    user,
    nextRace,
  );

  return (
    <Card
      key={combination.id}
      variant="glass"
      className="cursor-pointer hover:shadow-lg transition-shadow duration-200 h-full flex flex-col justify-between p-4 text-gray-200"
    >
      <div className="flex justify-between items-start mb-3">
        <StatusChip
          statusVariant={
            combination.userType === 'premium' ? 'warning' : 'success'
          }
          label={COMBINATION_USER_TYPE_LABELS[
            combination.userType
          ].toUpperCase()}
        />
        <p className="text-xs md:text-sm text-gray-500">
          Hasta: {new Date(combination.dateTo).toLocaleDateString()}
        </p>
      </div>

      <div className="flex-1 flex flex-col justify-center">
        <p className="text-lg md:text-xl font-semibold mt-1 mb-1 text-white text-center">
          {getCategoryName(combination)}
        </p>
        <p className="text-sm md:text-base mb-4 text-white text-center">
          {getCircuitName(combination)} ({getSimulatorName(combination)})
        </p>
      </div>

      {nextRace && (
        <Button
          variant="contained"
          onClick={() => canInscribe && handleInscription()}
          disabled={loading || success || !canInscribe}
        >
          {!canInscribe
            ? 'Iniciar sesión para inscribirse'
            : loading
            ? 'Inscribiendo...'
            : success
            ? 'Inscripto ✅'
            : 'Inscribirse'}
        </Button>
      )}

      <div>
        <Divider>Detalles</Divider>
        <div className="flex justify-center mt-4 gap-10 flex-wrap">
          <div>
            <p className="font-medium text-sm md:text-lg text-white">
              🏁 {combination.lapsNumber} VUELTAS
            </p>
          </div>
          <div>
            <p className="font-medium text-sm md:text-lg text-white">
              🛑 {combination.obligatoryStopsQuantity} PARADA(S)
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
