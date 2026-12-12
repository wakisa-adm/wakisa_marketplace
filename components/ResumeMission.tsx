import { LIBELLES_VEHICULE, choisirVehicule, quantiteAvecUnite } from '@/lib/catalogue';
import { DEPART_MISSION, remuneration } from '@/lib/transport';
import type { Commande } from '@/lib/types';

/** Trajet, charge, véhicule et rémunération d’une mission. */
export function ResumeMission({ commande }: { commande: Commande }) {
  const vehicule = commande.transport?.vehicule ?? choisirVehicule(commande.poidsTotalKg);
  return (
    <div className="space-y-1 text-sm">
      <p className="font-bold text-base">
        {DEPART_MISSION} → {commande.commune}
      </p>
      <p>
        {quantiteAvecUnite(commande.quantite, commande.unite)} · {commande.produitNom}
      </p>
      <p>
        {commande.poidsTotalKg} kg · {LIBELLES_VEHICULE[vehicule]}
      </p>
      <p
        className={`font-bold ${commande.livraisonAConvenir ? 'text-amber-800' : 'text-emerald-800'}`}
      >
        {remuneration(commande)}
      </p>
    </div>
  );
}
