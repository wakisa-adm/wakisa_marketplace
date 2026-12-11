import Link from 'next/link';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

type VarianteBouton = 'primaire' | 'secondaire' | 'danger';

interface BoutonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: VarianteBouton;
  children: ReactNode;
}

const STYLES_VARIANTE: Record<VarianteBouton, string> = {
  primaire:
    'bg-emerald-700 text-white hover:bg-emerald-800 active:bg-emerald-900 border border-emerald-700',
  secondaire:
    'bg-white text-slate-900 hover:bg-slate-50 active:bg-slate-100 border border-slate-300',
  danger:
    'bg-red-600 text-white hover:bg-red-700 active:bg-red-800 border border-red-600',
};

export function Bouton({
  variante = 'primaire',
  className = '',
  type = 'button',
  children,
  ...props
}: BoutonProps) {
  return (
    <button
      type={type}
      className={`w-full min-h-[48px] px-4 py-3 rounded-lg text-base font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2 ${STYLES_VARIANTE[variante]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

interface LienBoutonProps {
  href: string;
  variante?: VarianteBouton;
  className?: string;
  children: ReactNode;
}

/** Lien qui a l'apparence d'un Bouton (48 px min, pleine largeur). */
export function LienBouton({
  href,
  variante = 'primaire',
  className = '',
  children,
}: LienBoutonProps) {
  return (
    <Link
      href={href}
      className={`w-full min-h-[48px] px-4 py-3 rounded-lg text-base font-semibold transition-colors flex items-center justify-center gap-2 ${STYLES_VARIANTE[variante]} ${className}`}
    >
      {children}
    </Link>
  );
}
