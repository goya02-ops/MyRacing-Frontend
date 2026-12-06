import Button from '@mui/material/Button';
import { RiArrowLeftSLine, RiArrowRightSLine } from '@remixicon/react';

interface AdminPaginationProps {
  readonly page: number;
  readonly totalPages: number;
  readonly totalItems: number;
  readonly startIndex: number;
  readonly endIndex: number;
  readonly onPageChange: (page: number) => void;
}

export function AdminPagination({
  page,
  totalPages,
  totalItems,
  startIndex,
  endIndex,
  onPageChange,
}: Readonly<AdminPaginationProps>) {
  if (totalItems === 0) return null;

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-white/[0.08] pt-3 sm:flex-row">
      <p className="font-poppins text-xs text-[#DAD2C8]/60">
        Mostrando <span className="font-medium text-white">{startIndex}</span>–
        <span className="font-medium text-white">{endIndex}</span> de{' '}
        <span className="font-medium text-white">{totalItems}</span>
      </p>

      {totalPages > 1 && (
        <div className="flex items-center gap-2">
          <Button
            size="small"
            variant="outlined"
            disabled={page === 0}
            onClick={() => onPageChange(page - 1)}
            startIcon={<RiArrowLeftSLine size={16} />}
          >
            Anterior
          </Button>
          <span className="px-2 font-poppins text-xs text-[#DAD2C8]/75">
            Página {page + 1} de {totalPages}
          </span>
          <Button
            size="small"
            variant="outlined"
            disabled={page >= totalPages - 1}
            onClick={() => onPageChange(page + 1)}
            endIcon={<RiArrowRightSLine size={16} />}
          >
            Siguiente
          </Button>
        </div>
      )}
    </div>
  );
}
