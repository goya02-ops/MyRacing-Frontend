import type { ReactNode } from 'react';
import { ADMIN_SUB_SURFACE_CLASS } from './adminTableStyles';

interface AdminFormBoxProps {
  readonly title?: string;
  readonly children: ReactNode;
  readonly className?: string;
}

export function AdminFormBox({
  title,
  children,
  className = '',
}: Readonly<AdminFormBoxProps>) {
  return (
    <div
      className={`p-4 sm:p-5 ${ADMIN_SUB_SURFACE_CLASS} ${className}`.trim()}
    >
      {title && (
        <h3 className="mb-4 font-sans text-base font-semibold text-white">
          {title}
        </h3>
      )}
      {children}
    </div>
  );
}
