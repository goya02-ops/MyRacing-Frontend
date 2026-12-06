import type { ReactNode } from 'react';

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
      className={`rounded-lg border border-white/10 bg-[#060606] p-4 sm:p-5 ${className}`.trim()}
    >
      {title && (
        <h3 className="mb-4 font-poppins text-base font-semibold text-white">
          {title}
        </h3>
      )}
      {children}
    </div>
  );
}
