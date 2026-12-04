import { Suspense } from 'react';
import MuiTable from '@mui/material/Table';
import MuiTableBody from '@mui/material/TableBody';
import MuiTableCell from '@mui/material/TableCell';
import MuiTableContainer from '@mui/material/TableContainer';
import MuiTableHead from '@mui/material/TableHead';
import MuiTableRow from '@mui/material/TableRow';
import { useSimulatorAdminContext } from '../../../context/SimulatorAdminContext.tsx';
import { SimulatorRow } from './SimulatorRow.tsx';

export function SimulatorList() {
  const { simulators } = useSimulatorAdminContext();

  return (
    <MuiTableContainer>
      <MuiTable>
        <MuiTableHead>
          <MuiTableRow>
            <MuiTableCell>Nombre</MuiTableCell>
            <MuiTableCell>Estado</MuiTableCell>
            <MuiTableCell align="right">Acciones</MuiTableCell>
          </MuiTableRow>
        </MuiTableHead>
        <MuiTableBody>
          {simulators.map((s) => (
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
  );
}
