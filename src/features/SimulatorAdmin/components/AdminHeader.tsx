import Button from '@mui/material/Button';
import { RiAddLine } from '@remixicon/react';
import { AdminSectionHeader } from '../../AdminDashboard/components/AdminSectionHeader';

interface AdminHeaderProps {
  readonly listLength: number;
  readonly onNew: () => void;
}

export function AdminHeader({ listLength, onNew }: Readonly<AdminHeaderProps>) {
  return (
    <AdminSectionHeader
      title="Simuladores"
      count={listLength}
      countLabel="registrados"
      action={
        <Button
          variant="contained"
          startIcon={<RiAddLine size={16} />}
          onClick={onNew}
        >
          Nuevo Simulador
        </Button>
      }
    />
  );
}
