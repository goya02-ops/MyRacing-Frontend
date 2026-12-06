import { useEffect, useMemo, useState } from 'react';

interface PaginationViewportOptions {
  readonly rowHeight?: number;
  readonly reservedHeight?: number;
  readonly minRows?: number;
  readonly maxRows?: number;
}

function computePageSize({
  rowHeight = 56,
  reservedHeight = 500,
  minRows = 3,
  maxRows = 10,
}: PaginationViewportOptions): number {
  if (typeof window === 'undefined') return minRows;
  const available = window.innerHeight - reservedHeight;
  const computed = Math.floor(available / rowHeight);
  return Math.max(minRows, Math.min(maxRows, computed));
}

export function useAdminPagination<T>(
  items: readonly T[],
  options: PaginationViewportOptions = {}
) {
  const { rowHeight = 56, reservedHeight = 500, minRows = 3, maxRows = 10 } =
    options;

  const [rowsPerPage, setRowsPerPage] = useState(() =>
    computePageSize({ rowHeight, reservedHeight, minRows, maxRows })
  );
  const [page, setPage] = useState(0);

  useEffect(() => {
    const handleResize = () => {
      setRowsPerPage(
        computePageSize({ rowHeight, reservedHeight, minRows, maxRows })
      );
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [rowHeight, reservedHeight, minRows, maxRows]);

  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage));
  const safePage = Math.max(0, Math.min(page, totalPages - 1));

  const paginatedItems = useMemo(() => {
    const start = safePage * rowsPerPage;
    return items.slice(start, start + rowsPerPage);
  }, [items, safePage, rowsPerPage]);

  const startIndex = totalItems === 0 ? 0 : safePage * rowsPerPage + 1;
  const endIndex = Math.min(totalItems, (safePage + 1) * rowsPerPage);

  return {
    page: safePage,
    setPage,
    totalPages,
    rowsPerPage,
    paginatedItems,
    startIndex,
    endIndex,
    totalItems,
  };
}
