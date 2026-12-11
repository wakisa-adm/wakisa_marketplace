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

export function estRoleDemo(valeur: string | null): valeur is RoleDemo {
  return (
    valeur === 'boutiquier' ||
    valeur === 'grossiste' ||
    valeur === 'transporteur' ||
    valeur === 'admin'
  );
}
