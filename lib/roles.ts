import { NOM_PLATEFORME } from './reglages';
import type { RoleDemo } from './types';

export const LIBELLES_ROLE: Record<RoleDemo, string> = {
  boutiquier: 'Boutiquier',
  grossiste: 'Grossiste',
  transporteur: 'Transporteur',
  admin: `Équipe ${NOM_PLATEFORME}`,
};

/** Page d'arrivée de chaque rôle (après connexion ou changement de rôle). */
export const ESPACE_PAR_ROLE: Record<RoleDemo, string> = {
  boutiquier: '/catalogue',
  grossiste: '/grossiste',
  transporteur: '/transporteur',
  admin: '/admin/commandes',
};

/** Premier segment de l'adresse → rôle. Les pages publiques n'y sont pas. */
const ROLE_PAR_SECTION: Record<string, RoleDemo> = {
  admin: 'admin',
  grossiste: 'grossiste',
  transporteur: 'transporteur',
  catalogue: 'boutiquier',
  produit: 'boutiquier',
  devis: 'boutiquier',
  paiement: 'boutiquier',
  suivi: 'boutiquier',
  refus: 'boutiquier',
  panier: 'boutiquier',
  commandes: 'boutiquier',
};

/**
 * Rôle imposé par une page (lien partagé, adresse tapée).
 * null pour les pages publiques (/, /profil, /connexion, /argent-protege,
 * /demo-guidee) : elles gardent le rôle actuel.
 */
export function roleDeLaPage(chemin: string): RoleDemo | null {
  const section = chemin.split('/').filter(Boolean)[0] ?? '';
  return ROLE_PAR_SECTION[section] ?? null;
}

export function estRoleDemo(valeur: string | null): valeur is RoleDemo {
  return (
    valeur === 'boutiquier' ||
    valeur === 'grossiste' ||
    valeur === 'transporteur' ||
    valeur === 'admin'
  );
}
