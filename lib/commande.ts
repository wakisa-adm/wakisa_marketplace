import type { Commande, StatutCommande } from './types';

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
