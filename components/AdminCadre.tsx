'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { EnTete } from '@/components/EnTete';
import { useEtatDemo } from '@/components/EtatDemoProvider';

const ONGLETS = [
  { href: '/admin/commandes', libelle: 'Commandes' },
  { href: '/admin/vendeurs', libelle: 'Vendeurs' },
  { href: '/admin/litiges', libelle: 'Litiges' },
  { href: '/admin/versements', libelle: 'Versements' },
];

/** Cadre commun des écrans admin : onglets, mise en page large sur ordinateur. */
export function AdminCadre({ titre, children }: { titre: string; children: ReactNode }) {
  const chemin = usePathname().replace(/\/$/, '');
  const { pret } = useEtatDemo();
  return (
    <div className="min-h-screen pb-8">
      <EnTete titre={`Admin · ${titre}`} retourHref="/" large />
      <nav aria-label="Administration" className="bg-white border-b border-slate-200">
        <div className="max-w-lg md:max-w-6xl mx-auto px-2 flex">
          {ONGLETS.map((o) => (
            <Link
              key={o.href}
              href={o.href}
              aria-current={chemin === o.href ? 'page' : undefined}
              className={`flex-1 md:flex-none justify-center min-h-[48px] flex items-center px-1 md:px-3 text-[13px] md:text-sm font-semibold border-b-2 ${
                chemin === o.href
                  ? 'border-emerald-700 text-emerald-800'
                  : 'border-transparent text-slate-600'
              }`}
            >
              {o.libelle}
            </Link>
          ))}
        </div>
      </nav>
      <main className="max-w-lg md:max-w-6xl mx-auto px-4 py-4 space-y-3">
        <p className="text-xs text-slate-500">Démo : données fictives.</p>
        {pret ? children : <p className="text-sm">Chargement…</p>}
      </main>
    </div>
  );
}
