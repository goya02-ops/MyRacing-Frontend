import type { ReactNode } from 'react';
import { RiInboxLine } from '@remixicon/react';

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
    <div className="rounded-lg border border-white/[0.08] bg-[#060606] px-4 py-12 text-center">
      <div className="mx-auto mb-2.5 flex justify-center text-[#DAD2C8]/40">
        {icon ?? <RiInboxLine size={28} />}
      </div>
      <p className="font-poppins text-sm font-medium text-[#DAD2C8]/85">
        {message}
      </p>
      {description && (
        <p className="mt-1 font-poppins text-xs text-[#DAD2C8]/55">
          {description}
        </p>
      )}
    </div>
  );
}
