import Link from 'next/link';
import { NOM_PLATEFORME } from '@/lib/reglages';

interface EnTeteProps {
  titre?: string;
  sousTitre?: string;
  retourHref?: string;
  retourLibelle?: string;
  /** Mise en page large sur ordinateur (écrans admin). */
  large?: boolean;
}

export function EnTete({
  titre,
  sousTitre,
  retourHref,
  retourLibelle = 'Retour',
  large = false,
}: EnTeteProps) {
  return (
    <header className="bg-white border-b border-slate-200 px-4 py-3">
      <div className={`${large ? 'max-w-lg md:max-w-6xl' : 'max-w-lg'} mx-auto flex items-center justify-between gap-2`}>
        <div className="min-w-0">
          <Link
            href="/"
            className="text-lg font-bold tracking-tight text-emerald-800"
          >
            {NOM_PLATEFORME}
          </Link>
          {titre ? (
            <h1 className="text-base font-semibold text-slate-900 leading-tight mt-0.5">
              {titre}
            </h1>
          ) : null}
          {sousTitre ? (
            <p className="text-xs text-slate-600 mt-0.5">{sousTitre}</p>
          ) : null}
        </div>
        {retourHref ? (
          <Link
            href={retourHref}
            className="shrink-0 text-sm font-medium text-emerald-700 hover:underline px-2 py-1"
          >
            ← {retourLibelle}
          </Link>
        ) : null}
      </div>
    </header>
  );
}
