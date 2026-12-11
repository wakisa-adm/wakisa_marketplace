import type {
  Commande,
  CommuneConakry,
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
}

/** Crée une commande au statut « creee » (premier statut du cycle de vie). */
export function creerCommande(p: ParametresCommande): Commande {
  const maintenant = new Date().toISOString();
  const sousTotal = p.prixUnitaire * p.quantite;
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
  };
}
