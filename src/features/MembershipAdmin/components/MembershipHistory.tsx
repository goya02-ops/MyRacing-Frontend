import MuiTable from '@mui/material/Table';
import MuiTableBody from '@mui/material/TableBody';
import MuiTableCell from '@mui/material/TableCell';
import MuiTableContainer from '@mui/material/TableContainer';
import MuiTableHead from '@mui/material/TableHead';
import MuiTableRow from '@mui/material/TableRow';
import type { Membership } from '../../../types/entities';
import { StatusChip } from '../../../components/ui/StatusChip';
import { AdminEmptyState } from '../../AdminDashboard/components/AdminEmptyState';
import { AdminPagination } from '../../AdminDashboard/components/AdminPagination';
import { useAdminPagination } from '../../AdminDashboard/hooks/useAdminPagination';
import {
  ADMIN_TABLE_BODY_ROW_CLASS,
  ADMIN_TABLE_CELL_CLASS,
  ADMIN_TABLE_CONTAINER_CLASS,
  ADMIN_TABLE_HEAD_CELL_CLASS,
} from '../../AdminDashboard/components/adminTableStyles';

interface Props {
  readonly memberships: Membership[];
}

export default function MembershipHistory({ memberships }: Readonly<Props>) {
  const reversed = [...memberships].reverse();
  const {
    page,
    setPage,
    totalPages,
    paginatedItems,
    startIndex,
    endIndex,
    totalItems,
  } = useAdminPagination(reversed, { reservedHeight: 530 });

  const formatDateTime = (value: Date | string) => {
    const date = new Date(value);
    return date.toLocaleString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (memberships.length === 0) {
    return <AdminEmptyState message="No hay historial de valores" />;
  }

  return (
    <div className="space-y-4">
      <MuiTableContainer className={ADMIN_TABLE_CONTAINER_CLASS}>
        <MuiTable size="small">
          <MuiTableHead>
            <MuiTableRow>
              <MuiTableCell className={ADMIN_TABLE_HEAD_CELL_CLASS}>
                Fecha y Hora de Vigencia
              </MuiTableCell>
              <MuiTableCell
                align="right"
                className={ADMIN_TABLE_HEAD_CELL_CLASS}
              >
                Precio
              </MuiTableCell>
            </MuiTableRow>
          </MuiTableHead>
          <MuiTableBody>
            {paginatedItems.map((m) => (
              <MuiTableRow key={m.id} className={ADMIN_TABLE_BODY_ROW_CLASS}>
                <MuiTableCell
                  className={`${ADMIN_TABLE_CELL_CLASS} !font-medium !text-white`}
                >
                  {formatDateTime(m.dateFrom)} hs
                </MuiTableCell>
                <MuiTableCell align="right" className={ADMIN_TABLE_CELL_CLASS}>
                  <StatusChip statusVariant="neutral" label={`$${m.price}`} />
                </MuiTableCell>
              </MuiTableRow>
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
