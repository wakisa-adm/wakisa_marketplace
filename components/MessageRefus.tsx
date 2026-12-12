import { Carte } from '@/components/Carte';
import type { Commande } from '@/lib/types';

/** Écran 38 : l’acheteur a refusé, on ne demande plus le code. */
export function MessageRefus({ commande }: { commande: Commande }) {
  return (
    <Carte className="bg-amber-50 border-amber-300 text-sm text-amber-900 space-y-1">
      <p className="font-bold">Refusée par l’acheteur : retour au vendeur.</p>
      <p>Motif : {commande.litige?.motif ?? 'non précisé'}.</p>
    </Carte>
  );
}
