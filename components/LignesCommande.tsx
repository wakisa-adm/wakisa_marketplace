import { Prix } from '@/components/Prix';
import { quantiteAvecUnite } from '@/lib/catalogue';
import type { Commande } from '@/lib/types';

/** Détail des lignes d’une commande : quantité, produit et, si demandé, prix. */
export function LignesCommande({
  commande,
  prix = false,
}: {
  commande: Commande;
  prix?: boolean;
}) {
  return (
    <ul className="space-y-1">
      {commande.lignes.map((l) => (
        <li key={l.produitId} className="flex justify-between gap-2 text-sm">
          <span className="min-w-0">
            <span className="font-semibold">{quantiteAvecUnite(l.quantite, l.unite)}</span>
            {' · '}
            {l.produitNom}
            {prix && !commande.offreId ? (
              <span className="block text-xs text-slate-600">
                <Prix montant={l.prixUnitaire} className="" /> le {l.unite}
              </span>
            ) : null}
          </span>
          {prix ? <Prix montant={l.sousTotal} className="shrink-0 font-semibold" /> : null}
        </li>
      ))}
    </ul>
  );
}
