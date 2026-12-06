import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import { StatusChip } from '../../../components/ui/StatusChip';
import { formatDateTime } from '../../../utils/dateUtils.ts';
import { RaceUser } from '../../../types/entities.ts';
import {
  ADMIN_TABLE_BODY_ROW_CLASS,
  ADMIN_TABLE_CELL_CLASS,
} from '../../AdminDashboard/components/adminTableStyles';

interface RaceResultRowProps {
  readonly raceUser: RaceUser;
}

export function RaceResultRow({ raceUser }: Readonly<RaceResultRowProps>) {
  return (
    <TableRow className={ADMIN_TABLE_BODY_ROW_CLASS}>
      <TableCell className={`${ADMIN_TABLE_CELL_CLASS} !font-medium !text-white`}>
        {formatDateTime(raceUser.registrationDateTime)} hs
      </TableCell>
      <TableCell className={ADMIN_TABLE_CELL_CLASS}>
        {formatDateTime(raceUser.race?.raceDateTime)} hs
      </TableCell>
      <TableCell align="center" className={ADMIN_TABLE_CELL_CLASS}>
        <StatusChip statusVariant="neutral" label={raceUser.startPosition} />
      </TableCell>
      <TableCell align="center" className={ADMIN_TABLE_CELL_CLASS}>
        <StatusChip
          statusVariant={raceUser.finishPosition === 1 ? 'warning' : 'neutral'}
          label={raceUser.finishPosition}
        />
      </TableCell>
    </TableRow>
  );
}
