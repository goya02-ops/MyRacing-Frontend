import React, { lazy, Suspense } from 'react';
import {
  getCategoryName,
  getCircuitName,
  getSimulatorName,
} from '../../../utils/combination/getters';
import { COMBINATION_USER_TYPE_LABELS } from '../../../utils/combination/userType';
import Button from '@mui/material/Button';
import { StatusChip } from '../../../components/ui/StatusChip';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import Spinner from '../../../components/Spinner';
import { useCombinationAdminContext } from '../../../context/CombinationAdminContext';

const CombinationForm = lazy(() => import('../components/CombinationForm'));

export const CombinationList: React.FC = () => {
  const {
    filteredList,
    editing,
    isCreating,
    handleCancel,
    handleEditCombination,
  } = useCombinationAdminContext();

  return (
    <>
      {filteredList.map((comb) => (
        <React.Fragment key={comb.id}>
          <TableRow>
            <TableCell className="font-medium">
              {getSimulatorName(comb)}
            </TableCell>
            <TableCell>{getCategoryName(comb)}</TableCell>
            <TableCell>{getCircuitName(comb)}</TableCell>
            <TableCell>
              {comb.dateFrom
                ? new Date(comb.dateFrom).toLocaleDateString('es-AR')
                : 'N/A'}
            </TableCell>
            <TableCell>
              {comb.dateTo
                ? new Date(comb.dateTo).toLocaleDateString('es-AR')
                : 'N/A'}
            </TableCell>
            <TableCell className="text-center">
              <div className="flex flex-col items-center gap-1">
                <StatusChip
                  statusVariant="neutral"
                  title="Vueltas"
                  label={`V: ${comb.lapsNumber}`}
                />
                <StatusChip
                  statusVariant="neutral"
                  title="Paradas"
                  label={`P: ${comb.obligatoryStopsQuantity}`}
                />
              </div>
            </TableCell>
            <TableCell className="text-center">
              <StatusChip
                statusVariant={
                  comb.userType === 'premium' ? 'warning' : 'default'
                }
                label={COMBINATION_USER_TYPE_LABELS[
                  comb.userType
                ].toUpperCase()}
              />
            </TableCell>
            <TableCell className="text-right">
              <Button
                variant={
                  editing?.id === comb.id && !isCreating ? 'contained' : 'text'
                }
                onClick={() =>
                  editing?.id === comb.id && !isCreating
                    ? handleCancel()
                    : handleEditCombination(comb)
                }
              >
                {editing?.id === comb.id && !isCreating ? 'Cancelar' : 'Editar'}
              </Button>
            </TableCell>
          </TableRow>

          {editing?.id === comb.id && !isCreating && (
            <TableRow>
              <TableCell colSpan={8} className="p-0">
                <div className="bg-gray-900/50 p-4 border-t-2 border-orange-500">
                  <h3 className="text-lg font-semibold mb-4 text-orange-400">
                    Editar Combinación
                  </h3>
                  <Suspense
                    fallback={
                      <div className="text-center p-4">
                        <Spinner>Cargando formulario...</Spinner>
                      </div>
                    }
                  >
                    <CombinationForm />
                  </Suspense>
                </div>
              </TableCell>
            </TableRow>
          )}
        </React.Fragment>
      ))}
    </>
  );
};

export default CombinationList;
