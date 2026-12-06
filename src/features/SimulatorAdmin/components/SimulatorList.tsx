import { Suspense } from 'react';
import MuiTable from '@mui/material/Table';
import MuiTableBody from '@mui/material/TableBody';
import MuiTableCell from '@mui/material/TableCell';
import MuiTableContainer from '@mui/material/TableContainer';
import MuiTableHead from '@mui/material/TableHead';
import MuiTableRow from '@mui/material/TableRow';
import { useSimulatorAdminContext } from '../../../context/SimulatorAdminContext.tsx';
import { AdminEmptyState } from '../../AdminDashboard/components/AdminEmptyState';
import { AdminPagination } from '../../AdminDashboard/components/AdminPagination';
import { useAdminPagination } from '../../AdminDashboard/hooks/useAdminPagination';
import {
  ADMIN_TABLE_CONTAINER_CLASS,
  ADMIN_TABLE_HEAD_CELL_CLASS,
} from '../../AdminDashboard/components/adminTableStyles';
import { SimulatorRow } from './SimulatorRow.tsx';

export function SimulatorList() {
  const { simulators } = useSimulatorAdminContext();
  const {
    page,
    setPage,
    totalPages,
    paginatedItems,
    startIndex,
    endIndex,
    totalItems,
  } = useAdminPagination(simulators);

  if (simulators.length === 0) {
    return <AdminEmptyState message="No hay simuladores para mostrar" />;
  }

  return (
    <div className="space-y-4">
      <MuiTableContainer className={ADMIN_TABLE_CONTAINER_CLASS}>
        <MuiTable>
          <MuiTableHead>
            <MuiTableRow>
              <MuiTableCell className={ADMIN_TABLE_HEAD_CELL_CLASS}>
                Nombre
              </MuiTableCell>
              <MuiTableCell className={ADMIN_TABLE_HEAD_CELL_CLASS}>
                Estado
              </MuiTableCell>
              <MuiTableCell
                align="right"
                className={ADMIN_TABLE_HEAD_CELL_CLASS}
              >
                Acciones
              </MuiTableCell>
            </MuiTableRow>
          </MuiTableHead>
          <MuiTableBody>
            {paginatedItems.map((s) => (
              <Suspense
                key={s.id}
                fallback={
                  <MuiTableRow>
                    <MuiTableCell colSpan={3}>Cargando...</MuiTableCell>
                  </MuiTableRow>
                }
              >
                <SimulatorRow simulator={s} />
              </Suspense>
            ))}
          </MuiTableBody>
        </MuiTable>
      </MuiTableContainer>

      <AdminPagination
        page={page}
        totalPages={totalPages}
        totalItems={totalItems}
        startIndex={startIndex}
        endIndex={endIndex}
        onPageChange={setPage}
      />
    </div>
  );
}
