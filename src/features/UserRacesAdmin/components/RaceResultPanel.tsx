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
import { AdminErrorState } from '../../AdminDashboard/components/AdminErrorState';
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
  readonly racesError?: string | null;
  readonly onRetryRaces?: () => void;
  readonly raceUsers: RaceUser[];
  readonly filteredRaceUsers: RaceUser[];
}

export function RaceResultsPanel({
  selectedUser,
  loadingRaces,
  racesError,
  onRetryRaces,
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
      <div className="mb-4 flex flex-col justify-between gap-2 border-b border-[#1F1D1A] pb-4 md:flex-row md:items-center">
        <div>
          <h3 className="font-sans text-lg font-semibold text-white">
            {selectedUser.realName}
          </h3>
          <p className="font-sans text-xs text-[#F6BB20]">
            @{selectedUser.userName}
          </p>
        </div>
        {!loadingRaces && !racesError && (
          <StatusChip
            statusVariant="neutral"
            label={`Carreras visibles: ${filteredRaceUsers.length} / ${raceUsers.length}`}
          />
        )}
      </div>

      <RaceFilterPanel />

      {loadingRaces && <AdminLoadingState message="Cargando carreras..." />}

      {!loadingRaces && racesError && (
        <AdminErrorState
          message="No se pudieron cargar las carreras del piloto"
          detail={racesError}
          onRetry={onRetryRaces}
        />
      )}

      {!loadingRaces && !racesError && filteredRaceUsers.length === 0 && (
        <AdminEmptyState
          icon={<RiFlagLine size={26} />}
          message={
            raceUsers.length === 0
              ? 'Este piloto aún no tiene carreras registradas.'
              : 'No hay carreras que coincidan con los filtros.'
          }
        />
      )}

      {!loadingRaces && !racesError && filteredRaceUsers.length > 0 && (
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
