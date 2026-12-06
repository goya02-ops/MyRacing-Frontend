import MuiTable from '@mui/material/Table';
import MuiTableBody from '@mui/material/TableBody';
import MuiTableCell from '@mui/material/TableCell';
import MuiTableContainer from '@mui/material/TableContainer';
import MuiTableHead from '@mui/material/TableHead';
import MuiTableRow from '@mui/material/TableRow';
import { RiArrowLeftLine, RiFlagLine } from '@remixicon/react';
import { StatusChip } from '../../../components/ui/StatusChip';
import { User, RaceUser } from '../../../types/entities';
import { AdminEmptyState } from '../../AdminDashboard/components/AdminEmptyState';
import { AdminLoadingState } from '../../AdminDashboard/components/AdminLoadingState';
import { AdminPagination } from '../../AdminDashboard/components/AdminPagination';
import { useAdminPagination } from '../../AdminDashboard/hooks/useAdminPagination';
import {
  ADMIN_TABLE_CONTAINER_CLASS,
  ADMIN_TABLE_HEAD_CELL_CLASS,
} from '../../AdminDashboard/components/adminTableStyles';
import RaceFilterPanel from './RaceFilterPanel';
import { RaceResultRow } from './RaceResultRow';

interface RaceResultsPanelProps {
  readonly selectedUser: User | undefined;
  readonly loadingRaces: boolean;
  readonly raceUsers: RaceUser[];
  readonly filteredRaceUsers: RaceUser[];
}

export function RaceResultsPanel({
  selectedUser,
  loadingRaces,
  raceUsers,
  filteredRaceUsers,
}: Readonly<RaceResultsPanelProps>) {
  const {
    page,
    setPage,
    totalPages,
    paginatedItems,
    startIndex,
    endIndex,
    totalItems,
  } = useAdminPagination(filteredRaceUsers, { reservedHeight: 530 });

  if (!selectedUser) {
    return (
      <div className="min-w-0 flex-1">
        <AdminEmptyState
          icon={<RiArrowLeftLine size={24} />}
          message="Seleccione un usuario para ver sus carreras"
          description="Elija un piloto de la lista para consultar sus resultados y posiciones."
        />
      </div>
    );
  }

  return (
    <div className="min-w-0 flex-1">
      <div className="mb-4 flex flex-col justify-between gap-2 border-b border-white/[0.08] pb-4 md:flex-row md:items-center">
        <div>
          <h3 className="font-poppins text-lg font-semibold text-white">
            {selectedUser.realName}
          </h3>
          <p className="font-poppins text-xs text-[#F6BB20]">
            @{selectedUser.userName}
          </p>
        </div>
        {!loadingRaces && (
          <StatusChip
            statusVariant="neutral"
            label={`Carreras visibles: ${filteredRaceUsers.length} / ${raceUsers.length}`}
          />
        )}
      </div>

      <RaceFilterPanel />

      {loadingRaces && <AdminLoadingState message="Cargando carreras..." />}

      {!loadingRaces && filteredRaceUsers.length === 0 && (
        <AdminEmptyState
          icon={<RiFlagLine size={26} />}
          message="No hay carreras que coincidan con los filtros."
        />
      )}

      {!loadingRaces && filteredRaceUsers.length > 0 && (
        <MuiTableContainer className={ADMIN_TABLE_CONTAINER_CLASS}>
          <MuiTable size="small">
            <MuiTableHead>
              <MuiTableRow>
                <MuiTableCell className={ADMIN_TABLE_HEAD_CELL_CLASS}>
                  Fecha de Inscripción
                </MuiTableCell>
                <MuiTableCell className={ADMIN_TABLE_HEAD_CELL_CLASS}>
                  Fecha de la Carrera
                </MuiTableCell>
                <MuiTableCell
                  align="center"
                  className={ADMIN_TABLE_HEAD_CELL_CLASS}
                >
                  Largada
                </MuiTableCell>
                <MuiTableCell
                  align="center"
                  className={ADMIN_TABLE_HEAD_CELL_CLASS}
                >
                  Llegada
                </MuiTableCell>
              </MuiTableRow>
            </MuiTableHead>
            <MuiTableBody>
              {paginatedItems.map((ru) => (
                <RaceResultRow key={ru.id} raceUser={ru} />
              ))}
            </MuiTableBody>
          </MuiTable>
        </MuiTableContainer>
      )}

      {!loadingRaces && filteredRaceUsers.length > 0 && (
        <div className="mt-4">
          <AdminPagination
            page={page}
            totalPages={totalPages}
            totalItems={totalItems}
            startIndex={startIndex}
            endIndex={endIndex}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
