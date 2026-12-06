import type { ReactNode } from 'react';

interface AdminSectionHeaderProps {
  readonly title: string;
  readonly count?: number;
  readonly countLabel?: string;
  readonly subtitle?: string;
  readonly action?: ReactNode;
}

export function AdminSectionHeader({
  title,
  count,
  countLabel,
  subtitle,
  action,
}: Readonly<AdminSectionHeaderProps>) {
  return (
    <div className="flex flex-col gap-3 border-b border-white/[0.08] pb-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="font-poppins text-xl font-semibold tracking-tight text-white sm:text-2xl">
            {title}
          </h2>
          {typeof count === 'number' && (
            <span className="inline-flex items-center rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-poppins text-xs font-medium text-[#DAD2C8]/75">
              {count}
              {countLabel ? ` ${countLabel}` : ''}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="mt-1 font-poppins text-xs text-[#DAD2C8]/60">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  );
}
