import React, { lazy, Suspense } from 'react';
import Button from '@mui/material/Button';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import {
  getCategoryName,
  getCircuitName,
  getSimulatorName,
} from '../../../utils/combination/getters';
import { COMBINATION_USER_TYPE_LABELS } from '../../../utils/combination/userType';
import { StatusChip } from '../../../components/ui/StatusChip';
import Spinner from '../../../components/Spinner';
import { useCombinationAdminContext } from '../../../context/CombinationAdminContext';
import { Combination } from '../../../types/entities';
import { AdminFormBox } from '../../AdminDashboard/components/AdminFormBox';
import {
  ADMIN_TABLE_BODY_ROW_CLASS,
  ADMIN_TABLE_CELL_CLASS,
} from '../../AdminDashboard/components/adminTableStyles';

const CombinationForm = lazy(() => import('../components/CombinationForm'));

interface CombinationListProps {
  readonly items?: Combination[];
}

export const CombinationList: React.FC<CombinationListProps> = ({ items }) => {
  const {
    filteredList,
    editing,
    isCreating,
    handleCancel,
    handleEditCombination,
  } = useCombinationAdminContext();

  const rows = items ?? filteredList;

  return (
    <>
      {rows.map((comb) => {
        const isEditingThis = editing?.id === comb.id && !isCreating;

        return (
          <React.Fragment key={comb.id}>
            <TableRow className={ADMIN_TABLE_BODY_ROW_CLASS}>
              <TableCell
                className={`${ADMIN_TABLE_CELL_CLASS} !font-medium !text-white`}
              >
                {getSimulatorName(comb)}
              </TableCell>
              <TableCell className={ADMIN_TABLE_CELL_CLASS}>
                {getCategoryName(comb)}
              </TableCell>
              <TableCell className={ADMIN_TABLE_CELL_CLASS}>
                {getCircuitName(comb)}
              </TableCell>
              <TableCell className={ADMIN_TABLE_CELL_CLASS}>
                {comb.dateFrom
                  ? new Date(comb.dateFrom).toLocaleDateString('es-AR')
                  : 'N/A'}
              </TableCell>
              <TableCell className={ADMIN_TABLE_CELL_CLASS}>
                {comb.dateTo
                  ? new Date(comb.dateTo).toLocaleDateString('es-AR')
                  : 'N/A'}
              </TableCell>
              <TableCell align="center" className={ADMIN_TABLE_CELL_CLASS}>
                <div className="flex flex-col items-center gap-0.5 tabular-nums text-xs text-[#D6CEC2]">
                  <span title="Vueltas">{`V: ${comb.lapsNumber}`}</span>
                  <span title="Paradas">{`P: ${comb.obligatoryStopsQuantity}`}</span>
                </div>
              </TableCell>
              <TableCell align="center" className={ADMIN_TABLE_CELL_CLASS}>
                <StatusChip
                  statusVariant={
                    comb.userType === 'premium' ? 'warning' : 'neutral'
                  }
                  label={COMBINATION_USER_TYPE_LABELS[
                    comb.userType
                  ].toUpperCase()}
                />
              </TableCell>
              <TableCell align="right" className={ADMIN_TABLE_CELL_CLASS}>
                <Button
                  size="small"
                  variant={isEditingThis ? 'contained' : 'text'}
                  onClick={() =>
                    isEditingThis ? handleCancel() : handleEditCombination(comb)
                  }
                >
                  {isEditingThis ? 'Cancelar' : 'Editar'}
                </Button>
              </TableCell>
            </TableRow>

            {isEditingThis && (
              <TableRow>
                <TableCell colSpan={8} className="!border-b !border-[#1F1D1A] !p-3">
                  <AdminFormBox
                    title="Editar Combinación"
                    className="border-[#F6BB20]/30"
                  >
                    <Suspense
                      fallback={
                        <div className="p-4 text-center">
                          <Spinner>Cargando formulario...</Spinner>
                        </div>
                      }
                    >
                      <CombinationForm />
                    </Suspense>
                  </AdminFormBox>
                </TableCell>
              </TableRow>
            )}
          </React.Fragment>
        );
      })}
    </>
  );
};

export default CombinationList;
