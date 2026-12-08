import Button from '@mui/material/Button';
import { RiErrorWarningLine, RiRefreshLine } from '@remixicon/react';

interface AdminErrorStateProps {
  readonly message: string;
  readonly detail?: string;
  readonly onRetry?: () => void;
}

/**
 * Estado de error recuperable para secciones del panel de administración.
 */
export function AdminErrorState({
  message,
  detail,
  onRetry,
}: Readonly<AdminErrorStateProps>) {
  return (
    <div
      role="alert"
      className="rounded-lg border border-red-500/30 bg-red-950/20 px-4 py-10 text-center"
    >
      <div className="mx-auto mb-2.5 flex justify-center text-red-400">
        <RiErrorWarningLine size={28} aria-hidden="true" />
      </div>
      <p className="font-sans text-sm font-medium text-white">{message}</p>
      {detail && (
        <p className="mt-1 font-sans text-xs text-[#DAD2C8]/75">{detail}</p>
      )}
      {onRetry && (
        <div className="mt-4 flex justify-center">
          <Button
            size="small"
            variant="outlined"
            startIcon={<RiRefreshLine size={16} />}
            onClick={onRetry}
          >
            Reintentar
          </Button>
        </div>
      )}
    </div>
  );
}
