import type { ReactNode } from 'react';

interface SpinnerProps {
  readonly children?: ReactNode;
}

export default function Spinner({ children }: SpinnerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3 font-poppins text-sm text-[#DAD2C8]"
    >
      <div className="loader" aria-hidden="true" />
      {children && <span>{children}</span>}
    </div>
  );
}
