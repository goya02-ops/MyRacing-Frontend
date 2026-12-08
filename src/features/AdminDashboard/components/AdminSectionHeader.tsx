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
    <div className="flex flex-col gap-3 border-b border-[#1F1D1A] pb-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="font-sans text-xl font-semibold tracking-tight text-white sm:text-2xl">
            {title}
          </h2>
          {typeof count === 'number' && (
            <span className="inline-flex items-center rounded-md border border-[#1F1D1A] bg-[#151412] px-2.5 py-0.5 font-sans text-xs font-medium text-[#D6CEC2]">
              {count}
              {countLabel ? ` ${countLabel}` : ''}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="mt-1 font-sans text-xs text-[#B8AFA4]">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  );
}
