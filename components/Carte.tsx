import type { ReactNode } from 'react';

interface CarteProps {
  children: ReactNode;
  className?: string;
}

export function Carte({ children, className = '' }: CarteProps) {
  return (
    <div
      className={`bg-white border border-slate-200 rounded-xl p-4 shadow-xs ${className}`}
    >
      {children}
    </div>
  );
}
