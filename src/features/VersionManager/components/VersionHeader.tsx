import Button from '@mui/material/Button';
import { RiAddLine } from '@remixicon/react';

interface VersionHeaderProps {
  readonly title: string;
  readonly simulatorName: string;
  readonly onNewVersion: () => void;
}

export function VersionHeader({
  title,
  simulatorName,
  onNewVersion,
}: Readonly<VersionHeaderProps>) {
  return (
    <div className="flex flex-col gap-3 border-b border-white/[0.08] pb-3 sm:flex-row sm:items-center sm:justify-between">
      <h3 className="font-poppins text-base font-semibold text-white">
        Versiones de {title} para{' '}
        <span className="text-[#F6BB20]">{simulatorName}</span>
      </h3>
      <Button
        size="small"
        variant="contained"
        startIcon={<RiAddLine size={15} />}
        onClick={onNewVersion}
      >
        Nueva Versión
      </Button>
    </div>
  );
}
