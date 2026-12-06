import type { ReactNode } from 'react';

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
      className={`rounded-xl border border-white/[0.12] bg-black p-5 text-[#DAD2C8] sm:p-6 ${className}`.trim()}
    >
      {children}
    </section>
  );
}
