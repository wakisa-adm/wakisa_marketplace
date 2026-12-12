import { ETAPES_SUIVI, rangSuivi } from '@/lib/commande';
import type { StatutCommande } from '@/lib/types';

interface EtapesCommandeProps {
  statut: StatutCommande;
}

export function EtapesCommande({ statut }: EtapesCommandeProps) {
  const rang = rangSuivi(statut);
  const libelles = ETAPES_SUIVI.map((libelle, i) =>
    i === 1 && statut === 'a_payer_livraison'
      ? 'À payer à la livraison'
      : i === 1
        ? 'Paiement'
        : libelle
  );

  return (
    <ol className="space-y-1.5">
      {libelles.map((libelle, i) => {
        const fait = i < rang || (i === rang && statut === 'cloturee');
        const courant = i === rang && statut !== 'cloturee';
        return (
          <li
            key={libelle}
            aria-current={courant ? 'step' : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${
              courant
                ? 'bg-emerald-100 font-bold text-emerald-900'
                : fait
                  ? 'text-slate-800'
                  : 'text-slate-400'
            }`}
          >
            <span
              aria-hidden="true"
              className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center text-xs font-bold ${
                fait || courant
                  ? 'bg-emerald-700 text-white'
                  : 'bg-slate-200 text-slate-500'
              }`}
            >
              {fait ? '✓' : i + 1}
            </span>
            {libelle}
          </li>
        );
      })}
    </ol>
  );
}
