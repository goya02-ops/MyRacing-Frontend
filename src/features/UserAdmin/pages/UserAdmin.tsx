import Button from '@mui/material/Button';
import MuiTable from '@mui/material/Table';
import MuiTableBody from '@mui/material/TableBody';
import MuiTableCell from '@mui/material/TableCell';
import MuiTableContainer from '@mui/material/TableContainer';
import MuiTableHead from '@mui/material/TableHead';
import MuiTableRow from '@mui/material/TableRow';
import { RiUserLine } from '@remixicon/react';
import { StatusChip } from '../../../components/ui/StatusChip';
import { COMBINATION_USER_TYPE_LABELS } from '../../../utils/combination/userType';
import { useUserAdminData } from '../hooks/useUserAdminData';
import { AdminPanelShell } from '../../AdminDashboard/components/AdminPanelShell';
import { AdminSectionHeader } from '../../AdminDashboard/components/AdminSectionHeader';
import { AdminEmptyState } from '../../AdminDashboard/components/AdminEmptyState';
import { AdminErrorState } from '../../AdminDashboard/components/AdminErrorState';
import { AdminLoadingState } from '../../AdminDashboard/components/AdminLoadingState';
import { AdminPagination } from '../../AdminDashboard/components/AdminPagination';
import { useAdminPagination } from '../../AdminDashboard/hooks/useAdminPagination';
import {
  ADMIN_TABLE_BODY_ROW_CLASS,
  ADMIN_TABLE_CELL_CLASS,
  ADMIN_TABLE_CONTAINER_CLASS,
  ADMIN_TABLE_HEAD_CELL_CLASS,
} from '../../AdminDashboard/components/adminTableStyles';

export default function UserAdmin() {
  const {
    list,
    loading,
    isError,
    error,
    total,
    hasNextPage,
    isFetchingNextPage,
    loadMore,
    refetch,
  } = useUserAdminData();
  const {
    page,
    setPage,
    totalPages,
    paginatedItems,
    startIndex,
    endIndex,
    totalItems,
  } = useAdminPagination(list);
  if (loading) {
    return <AdminLoadingState message="Cargando usuarios..." />;
  }

  if (isError) {
    return (
      <AdminPanelShell>
        <AdminErrorState
          message="No se pudieron cargar los usuarios"
          detail={error?.message}
          onRetry={refetch}
        />
      </AdminPanelShell>
    );
  }

  return (
    <AdminPanelShell className="space-y-6">
      <AdminSectionHeader
        title="Usuarios Registrados"
        subtitle={`Mostrando ${list.length} pilotos (${total} cuentas totales en el sistema)`}
      />

      {list.length === 0 ? (
        <AdminEmptyState
          icon={<RiUserLine size={28} />}
          message="No hay usuarios para mostrar"
        />
      ) : (
        <MuiTableContainer className={ADMIN_TABLE_CONTAINER_CLASS}>
          <MuiTable>
            <MuiTableHead>
              <MuiTableRow>
                <MuiTableCell className={ADMIN_TABLE_HEAD_CELL_CLASS}>
                  Usuario
                </MuiTableCell>
                <MuiTableCell className={ADMIN_TABLE_HEAD_CELL_CLASS}>
                  Nombre Real
                </MuiTableCell>
                <MuiTableCell className={ADMIN_TABLE_HEAD_CELL_CLASS}>
                  Email
                </MuiTableCell>
                <MuiTableCell
                  align="right"
                  className={ADMIN_TABLE_HEAD_CELL_CLASS}
                >
                  Tipo
                </MuiTableCell>
              </MuiTableRow>
            </MuiTableHead>
            <MuiTableBody>
              {paginatedItems.map((user) => (
                <MuiTableRow key={user.id} className={ADMIN_TABLE_BODY_ROW_CLASS}>
                  <MuiTableCell
                    className={`${ADMIN_TABLE_CELL_CLASS} !font-medium !text-white`}
                  >
                    {user.userName}
                  </MuiTableCell>
                  <MuiTableCell className={ADMIN_TABLE_CELL_CLASS}>
                    {user.realName}
                  </MuiTableCell>
                  <MuiTableCell className={`${ADMIN_TABLE_CELL_CLASS} min-w-[200px] break-all`}>
                    {user.email}
                  </MuiTableCell>
                  <MuiTableCell align="right" className={`${ADMIN_TABLE_CELL_CLASS} whitespace-nowrap`}>
                    <StatusChip
                      statusVariant={
                        user.type === 'premium' ? 'warning' : 'neutral'
                      }
                      label={
                        user.type === 'premium' || user.type === 'common'
                          ? COMBINATION_USER_TYPE_LABELS[user.type].toUpperCase()
                          : user.type.toUpperCase()
                      }
                    />
                  </MuiTableCell>
                </MuiTableRow>
              ))}
            </MuiTableBody>
          </MuiTable>
        </MuiTableContainer>
      )}

      <AdminPagination
        page={page}
        totalPages={totalPages}
        totalItems={totalItems}
        startIndex={startIndex}
        endIndex={endIndex}
        onPageChange={setPage}
      />

      {hasNextPage && (
        <div className="flex justify-center pt-2">
          <Button
            size="small"
            variant="outlined"
            onClick={loadMore}
            disabled={isFetchingNextPage}
          >
            {isFetchingNextPage ? 'Cargando...' : 'Cargar más'}
          </Button>
        </div>
      )}
    </AdminPanelShell>
  );
}
