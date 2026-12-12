import { calculerCommission } from './devis';
import { REGLE_PAIEMENT_VENDEUR } from './reglages';
import type {
  Commande,
  CommuneConakry,
  Paiement,
  Produit,
  StatutCommande,
} from './types';

export const LIBELLES_STATUT: Record<StatutCommande, string> = {
  creee: 'Commande passée',
  payee: 'Payée (démo)',
  a_payer_livraison: 'À payer à la livraison',
  preparee: 'Prête à partir',
  remise_coursier: 'Remise au coursier',
  en_route: 'En livraison',
  livree: 'Livrée',
  cloturee: 'Clôturée',
  refusee: 'Refusée à la livraison',
  litige: 'En litige (décision sous 72 h)',
};

export const TRANSITIONS_PERMISES: Record<StatutCommande, StatutCommande[]> = {
  creee: ['payee', 'a_payer_livraison'],
  payee: ['preparee'],
  a_payer_livraison: ['preparee'],
  preparee: ['remise_coursier'],
  remise_coursier: ['en_route'],
  en_route: ['livree', 'refusee'],
  livree: ['cloturee'],
  refusee: ['litige'],
  litige: ['cloturee'],
  cloturee: [],
};

export function transitionEstPermise(
  depuis: StatutCommande,
  vers: StatutCommande
): boolean {
  return TRANSITIONS_PERMISES[depuis].includes(vers);
}

/**
 * Change le statut d'une commande en vérifiant que la transition est autorisée
 * par le cycle de vie défini dans le cahier technique (section 5).
 */
export function changerStatut(
  commande: Commande,
  nouveauStatut: StatutCommande,
  note?: string
): Commande {
  if (!transitionEstPermise(commande.statut, nouveauStatut)) {
    throw new Error(
      `Transition non autorisée : impossible de passer de "${commande.statut}" à "${nouveauStatut}".`
    );
  }

  return {
    ...commande,
    statut: nouveauStatut,
    historique: [
      ...commande.historique,
      {
        statut: nouveauStatut,
        date: new Date().toISOString(),
        ...(note ? { note } : {}),
      },
    ],
  };
}

interface ParametresCommande {
  boutiquierId: string;
  produit: Produit;
  quantite: number;
  prixUnitaire: number;
  fraisLivraison: number;
  commune: CommuneConakry;
  adresseRepere: string;
  offre?: { id: string; prixTotal: number };
  livraisonAConvenir?: boolean;
}

/** Crée une commande au statut « creee » (premier statut du cycle de vie). */
export function creerCommande(p: ParametresCommande): Commande {
  const maintenant = new Date().toISOString();
  const sousTotal = p.offre ? p.offre.prixTotal : p.prixUnitaire * p.quantite;
  const code = String(Math.floor(Math.random() * 10000)).padStart(4, '0');
  return {
    id: `cmd-${Date.now()}`,
    boutiquierId: p.boutiquierId,
    vendeurId: p.produit.vendeurId,
    produitId: p.produit.id,
    produitNom: p.produit.nom,
    quantite: p.quantite,
    unite: p.produit.unite,
    prixUnitaire: p.prixUnitaire,
    sousTotal,
    fraisLivraison: p.fraisLivraison,
    total: sousTotal + p.fraisLivraison,
    commune: p.commune,
    adresseRepere: p.adresseRepere,
    poidsTotalKg: p.quantite * p.produit.poidsUnitaireKg,
    statut: 'creee',
    historique: [{ statut: 'creee', date: maintenant }],
    codeRemise: { code, essaisRestants: 3 },
    creeLe: maintenant,
    ...(p.offre ? { offreId: p.offre.id } : {}),
    ...(p.livraisonAConvenir ? { livraisonAConvenir: true } : {}),
  };
}

/** Rang de chaque statut dans le parcours affiché au boutiquier. */
const RANG_SUIVI: Record<StatutCommande, number> = {
  creee: 0,
  payee: 1,
  a_payer_livraison: 1,
  preparee: 2,
  remise_coursier: 3,
  en_route: 4,
  livree: 5,
  cloturee: 6,
  refusee: 4,
  litige: 4,
};

export const ETAPES_SUIVI = [
  'Commande passée',
  'Paiement',
  'Prête à partir',
  'Remise au coursier',
  'En livraison',
  'Livrée',
  'Clôturée',
];

export function rangSuivi(statut: StatutCommande): number {
  return RANG_SUIVI[statut];
}

/** Vrai tant que la commande n'est pas encore en route (hors paiement non fait). */
export function estAvantEnRoute(statut: StatutCommande): boolean {
  return RANG_SUIVI[statut] < RANG_SUIVI.en_route;
}

/** Construit l'objet Paiement (simulé) d'une commande. */
export function creerPaiement(
  commande: Commande,
  mode: Paiement['mode']
): Paiement {
  const commission = calculerCommission(commande.sousTotal);
  return {
    id: `pay-${commande.id}`,
    commandeId: commande.id,
    mode,
    montantTotal: commande.total,
    commissionPlateforme: commission,
    montantVendeur: commande.sousTotal - commission,
    montantTransporteur: commande.fraisLivraison,
    vendeurPaye: false,
    transporteurPaye: false,
    statut: mode === 'livraison' ? 'en_attente' : 'confirme',
    simule: true,
  };
}

/** Enregistre le choix de paiement : « payee » ou « a_payer_livraison ». */
export function payerCommande(
  commande: Commande,
  mode: Paiement['mode']
): Commande {
  const suivant = changerStatut(
    commande,
    mode === 'livraison' ? 'a_payer_livraison' : 'payee',
    mode === 'livraison' ? undefined : 'Paiement simulé (démo)'
  );
  return { ...suivant, paiement: creerPaiement(commande, mode) };
}

/** Refus à la livraison : « refusee » puis « litige » (automatique). */
export function refuserCommande(commande: Commande, motif: string): Commande {
  const refusee = changerStatut(commande, 'refusee', motif);
  const litige = changerStatut(refusee, 'litige', 'Décision attendue');
  return {
    ...litige,
    litige: {
      id: `lit-${commande.id}`,
      commandeId: commande.id,
      motif,
      photoSimulee: 'photo-simulee.jpg',
      ouvertLe: new Date().toISOString(),
    },
  };
}

/**
 * Remise au coursier (scan du QR). Avec la règle « au_scan_retrait », le vendeur
 * est payé ici, sauf paiement à la livraison : l’argent n’est pas encore encaissé.
 */
export function remettreAuCoursier(commande: Commande, note?: string): Commande {
  const remise = changerStatut(commande, 'remise_coursier', note);
  const { paiement } = remise;
  if (
    REGLE_PAIEMENT_VENDEUR !== 'au_scan_retrait' ||
    !paiement ||
    paiement.mode === 'livraison'
  ) {
    return remise;
  }
  return {
    ...remise,
    paiement: {
      ...paiement,
      vendeurPaye: true,
      vendeurPayeLe: new Date().toISOString(),
    },
  };
}

/** Raccourci de démo : avance la commande jusqu'à « en_route » en passant par chaque étape. */
export function simulerArriveeCoursier(commande: Commande): Commande {
  let courante = commande;
  for (const statut of ['preparee', 'remise_coursier', 'en_route'] as const) {
    if (rangSuivi(courante.statut) < rangSuivi(statut)) {
      courante =
        statut === 'remise_coursier'
          ? remettreAuCoursier(courante, 'Simulation (démo)')
          : changerStatut(courante, statut, 'Simulation (démo)');
    }
  }
  return courante;
}
