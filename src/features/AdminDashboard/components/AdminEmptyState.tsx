import type { ReactNode } from 'react';
import { RiInboxLine } from '@remixicon/react';
import { ADMIN_SUB_SURFACE_CLASS } from './adminTableStyles';

interface AdminEmptyStateProps {
  readonly message: string;
  readonly description?: string;
  readonly icon?: ReactNode;
}

export function AdminEmptyState({
  message,
  description,
  icon,
}: Readonly<AdminEmptyStateProps>) {
  return (
    <div className={`px-4 py-12 text-center ${ADMIN_SUB_SURFACE_CLASS}`}>
      <div className="mx-auto mb-2.5 flex justify-center text-[#A89F94]">
        {icon ?? <RiInboxLine size={28} aria-hidden="true" />}
      </div>
      <p className="font-sans text-sm font-medium text-[#E5DFD7]">
        {message}
      </p>
      {description && (
        <p className="mt-1 font-sans text-xs text-[#B8AFA4]">
          {description}
        </p>
      )}
    </div>
  );
}
