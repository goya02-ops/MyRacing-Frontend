import type { ReactNode } from 'react';
import { ADMIN_PANEL_SURFACE_CLASS } from './adminTableStyles';

interface AdminPanelShellProps {
  readonly children: ReactNode;
  readonly className?: string;
}

export function AdminPanelShell({
  children,
  className = '',
}: Readonly<AdminPanelShellProps>) {
  return (
    <section
      className={`w-full min-w-0 p-4 sm:p-6 ${ADMIN_PANEL_SURFACE_CLASS} ${className}`.trim()}
    >
      {children}
    </section>
  );
}
