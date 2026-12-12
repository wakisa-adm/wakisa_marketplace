// Administration : décision sur les litiges, versements et commissions du mois.
import { changerStatut, titreCommande } from './commande';
import type { Commande, EtatDemo, Litige } from './types';

export type DecisionLitige = NonNullable<Litige['decision']>;

export const LIBELLES_DECISION: Record<DecisionLitige, string> = {
  rembourser_acheteur: 'acheteur remboursé',
  annuler_commande: 'commande annulée',
  payer_vendeur: 'vendeur payé',
};

/** Paiement à la livraison : l’acheteur n’a rien payé, on annule au lieu de rembourser. */
export function decisionsPossibles(
  commande: Commande
): { decision: DecisionLitige; libelle: string }[] {
  return [
    commande.paiement?.mode === 'livraison'
      ? { decision: 'annuler_commande', libelle: 'Annuler la commande' }
      : { decision: 'rembourser_acheteur', libelle: 'Rembourser l’acheteur' },
    { decision: 'payer_vendeur', libelle: 'Payer le vendeur' },
  ];
}

/** Décision de l’admin : « cloturee ». La course reste toujours payée au transporteur. */
export function trancherLitige(commande: Commande, decision: DecisionLitige): Commande {
  if (!commande.litige) throw new Error('Pas de litige.');
  const maintenant = new Date().toISOString();
  const cloturee = changerStatut(commande, 'cloturee', `Décision : ${LIBELLES_DECISION[decision]}`);
  const p = commande.paiement;
  return {
    ...cloturee,
    litige: { ...commande.litige, decision, trancheLe: maintenant },
    paiement: p && {
      ...p,
      transporteurPaye: true,
      transporteurPayeLe: maintenant,
      ...(decision === 'payer_vendeur'
        ? { vendeurPaye: true, vendeurPayeLe: p.vendeurPayeLe ?? maintenant }
        : {}),
      ...(decision === 'rembourser_acheteur' ? { statut: 'rembourse' as const } : {}),
    },
  };
}

export interface LigneVersement {
  id: string;
  date: string;
  produit: string;
  beneficiaire: string;
  /** null : rémunération sur devis (livraison à convenir). */
  montant: number | null;
  commission: number;
}

export function versementsDuMois(etat: EtatDemo, maintenant: Date) {
  const debut = new Date(maintenant.getFullYear(), maintenant.getMonth(), 1).getTime();
  const duMois = (date?: string) => !!date && Date.parse(date) >= debut;
  const recents = (a: LigneVersement, b: LigneVersement) => b.date.localeCompare(a.date);

  const vendeurs: LigneVersement[] = etat.commandes
    .filter((c) => c.paiement?.vendeurPaye && duMois(c.paiement.vendeurPayeLe))
    .map((c) => ({
      id: c.id,
      date: c.paiement!.vendeurPayeLe!,
      produit: titreCommande(c),
      beneficiaire: etat.grossistes.find((v) => v.id === c.vendeurId)?.nom ?? c.vendeurId,
      montant: c.paiement!.montantVendeur,
      commission: c.paiement!.commissionPlateforme,
    }))
    .sort(recents);

  const transporteurs: LigneVersement[] = etat.commandes
    .filter((c) => c.paiement?.transporteurPaye && duMois(c.paiement.transporteurPayeLe))
    .map((c) => ({
      id: c.id,
      date: c.paiement!.transporteurPayeLe!,
      produit: titreCommande(c),
      beneficiaire:
        etat.transporteurs.find((t) => t.id === c.transport?.transporteurId)?.nom ??
        'Coursier (démo)',
      montant: c.livraisonAConvenir ? null : c.paiement!.montantTransporteur,
      commission: 0,
    }))
    .sort(recents);

  const somme = (lignes: LigneVersement[], champ: 'montant' | 'commission') =>
    lignes.reduce((total, l) => total + (l[champ] ?? 0), 0);

  return {
    vendeurs,
    transporteurs,
    commissions: somme(vendeurs, 'commission'),
    totalVendeurs: somme(vendeurs, 'montant'),
    totalTransporteurs: somme(transporteurs, 'montant'),
  };
}
