import { LIBELLES_STATUT } from '@/lib/commande';
import type { StatutCommande } from '@/lib/types';

const COULEUR_STATUT: Partial<Record<StatutCommande, string>> = {
  cloturee: 'bg-emerald-100 text-emerald-900',
  litige: 'bg-red-100 text-red-900',
  refusee: 'bg-red-100 text-red-900',
  creee: 'bg-slate-100 text-slate-800',
};

/** Statut d’une commande en pastille de couleur. */
export function BadgeStatut({ statut }: { statut: StatutCommande }) {
  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
        COULEUR_STATUT[statut] ?? 'bg-amber-100 text-amber-900'
      }`}
    >
      {LIBELLES_STATUT[statut]}
    </span>
  );
}
