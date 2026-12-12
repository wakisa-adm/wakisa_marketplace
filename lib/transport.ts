// Missions de transport : proposition, acceptation, départ, code de remise, clôture.
import { choisirVehicule } from './catalogue';
import { changerStatut } from './commande';
import { formatPrix } from './format';
import type { Commande, Transporteur } from './types';

export const DEPART_MISSION = 'Marché de Madina';

/** Jamais 0 GNF : une livraison à convenir est payée sur devis. */
export function remuneration(commande: Commande): string {
  return commande.livraisonAConvenir
    ? 'Rémunération sur devis'
    : `Rémunération : ${formatPrix(commande.fraisLivraison)}`;
}

/** Coursier fictif dont le véhicule convient au poids. */
export function transporteurPour(
  commande: Commande,
  transporteurs: Transporteur[]
): Transporteur | undefined {
  const vehicule = choisirVehicule(commande.poidsTotalKg);
  return transporteurs.find((t) => t.vehicule === vehicule);
}

export function estMissionProposee(commande: Commande, refusees: string[]): boolean {
  return (
    commande.statut === 'remise_coursier' &&
    !commande.transport &&
    !refusees.includes(commande.id)
  );
}

export function estRefuseeParAcheteur(commande: Commande): boolean {
  return (
    commande.statut === 'refusee' || commande.statut === 'litige' || !!commande.litige
  );
}

export function accepterMission(
  commande: Commande,
  transporteurs: Transporteur[]
): Commande {
  const coursier = transporteurPour(commande, transporteurs);
  if (!estMissionProposee(commande, []) || !coursier) {
    throw new Error('Mission non disponible.');
  }
  return {
    ...commande,
    transport: {
      id: `tr-${commande.id}`,
      commandeId: commande.id,
      transporteurId: coursier.id,
      depart: DEPART_MISSION,
      arriveeCommune: commande.commune,
      adresseLivraison: commande.adresseRepere,
      poidsTotalKg: commande.poidsTotalKg,
      vehicule: coursier.vehicule,
      tarif: commande.fraisLivraison,
      statut: 'accepte',
    },
  };
}

/** « Je pars » : statut en_route. */
export function partirEnLivraison(commande: Commande): Commande {
  if (!commande.transport) throw new Error('Mission non acceptée.');
  const suivante = changerStatut(commande, 'en_route');
  return { ...suivante, transport: { ...commande.transport, statut: 'en_route' } };
}

export type ResultatCode = 'bon' | 'faux' | 'bloque';

/**
 * Code correct : « livree », puis « cloturee » tout de suite. Le transporteur est
 * payé à la réception ; le vendeur aussi (sauf s’il l’a déjà été au scan).
 */
export function verifierCodeRemise(
  commande: Commande,
  saisie: string
): { commande: Commande; resultat: ResultatCode } {
  const { codeRemise } = commande;
  if (commande.statut !== 'en_route' || codeRemise.essaisRestants <= 0) {
    return { commande, resultat: 'bloque' };
  }
  if (saisie !== codeRemise.code) {
    const essaisRestants = codeRemise.essaisRestants - 1;
    return {
      commande: { ...commande, codeRemise: { ...codeRemise, essaisRestants } },
      resultat: essaisRestants === 0 ? 'bloque' : 'faux',
    };
  }
  return { resultat: 'bon', commande: confirmerRemise(commande, 'Code de remise correct') };
}

/**
 * Scan du QR de l'acheteur : même effet que le bon code.
 * Reste possible après 3 mauvais codes, car un QR ne se devine pas.
 */
export function scannerRemise(commande: Commande): {
  commande: Commande;
  resultat: ResultatCode;
} {
  if (commande.statut !== 'en_route') return { commande, resultat: 'bloque' };
  return { resultat: 'bon', commande: confirmerRemise(commande, 'QR de l’acheteur scanné') };
}

/** Livraison confirmée : commande clôturée, vendeur et transporteur payés (démo). */
function confirmerRemise(commande: Commande, motif: string): Commande {
  const { codeRemise } = commande;
  const maintenant = new Date().toISOString();
  const livree = changerStatut(
    { ...commande, codeRemise: { ...codeRemise, valideLe: maintenant } },
    'livree',
    motif
  );
  const cloturee = changerStatut(livree, 'cloturee', 'Vendeur et transporteur payés (démo)');
  const p = commande.paiement;
  return {
    ...cloturee,
    transport: commande.transport && { ...commande.transport, statut: 'livre' },
    paiement: p && {
      ...p,
      statut: 'confirme',
      transporteurPaye: true,
      transporteurPayeLe: maintenant,
      vendeurPaye: true,
      vendeurPayeLe: p.vendeurPayeLe ?? maintenant,
    },
  };
}
