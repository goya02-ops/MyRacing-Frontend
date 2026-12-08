import { lazy, Suspense } from 'react';
import Button from '@mui/material/Button';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import { Simulator } from '../../../types/entities';
import { StatusChip } from '../../../components/ui/StatusChip';
import { useSimulatorAdminContext } from '../../../context/SimulatorAdminContext.tsx';
import {
  ADMIN_TABLE_BODY_ROW_CLASS,
  ADMIN_TABLE_CELL_CLASS,
} from '../../AdminDashboard/components/adminTableStyles';
import { getEntityStatusDisplay } from '../../AdminDashboard/utils/statusDisplay';

const VersionManager = lazy(() => import('../../../features/VersionManager'));

interface SimulatorRowProps {
  readonly simulator: Simulator;
}

export function SimulatorRow({ simulator: s }: Readonly<SimulatorRowProps>) {
  const {
    editingSimulator,
    isCreatingSimulator,
    activeManager,
    handleEditSimulator,
    handleCancelSimulator,
    handleToggleManager,
  } = useSimulatorAdminContext();

  const isEditingThis = editingSimulator?.id === s.id && !isCreatingSimulator;
  const isManagerOpen =
    activeManager.simulator?.id === s.id && !editingSimulator;

  const isActiveCategory =
    activeManager.simulator?.id === s.id && activeManager.type === 'category';
  const isActiveCircuit =
    activeManager.simulator?.id === s.id && activeManager.type === 'circuit';

  const statusDisplay = getEntityStatusDisplay(s.status);

  return (
    <>
      <TableRow className={ADMIN_TABLE_BODY_ROW_CLASS}>
        <TableCell className={`${ADMIN_TABLE_CELL_CLASS} !font-medium !text-white`}>
          {s.name}
        </TableCell>
        <TableCell className={ADMIN_TABLE_CELL_CLASS}>
          <StatusChip
            statusVariant={statusDisplay.variant}
            label={statusDisplay.label}
          />
        </TableCell>
        <TableCell align="right" className={ADMIN_TABLE_CELL_CLASS}>
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              size="small"
              variant={isEditingThis ? 'contained' : 'text'}
              onClick={() =>
                isEditingThis ? handleCancelSimulator() : handleEditSimulator(s)
              }
            >
              {isEditingThis ? 'Cancelar' : 'Editar'}
            </Button>

            <Button
              size="small"
              variant={isActiveCategory ? 'contained' : 'outlined'}
              onClick={() => handleToggleManager(s, 'category')}
            >
              {isActiveCategory ? 'Ocultar' : 'Ver'} Cat.
            </Button>

            <Button
              size="small"
              variant={isActiveCircuit ? 'contained' : 'outlined'}
              onClick={() => handleToggleManager(s, 'circuit')}
            >
              {isActiveCircuit ? 'Ocultar' : 'Ver'} Circ.
            </Button>
          </div>
        </TableCell>
      </TableRow>

      {isManagerOpen && (
        <TableRow key={`${s.id}-manager`}>
          <TableCell colSpan={3} className="!border-b !border-[#1F1D1A] !p-3">
            <Suspense
              fallback={
                <div className="p-4 text-center text-sm text-[#DAD2C8]/60">
                  Cargando Manager...
                </div>
              }
            >
              <VersionManager />
            </Suspense>
          </TableCell>
        </TableRow>
      )}
    </>
  );
}
