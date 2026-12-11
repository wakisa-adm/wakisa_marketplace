import { MONNAIE, type MonnaieSupportee } from './reglages';

/**
 * Formate un montant avec des espaces comme séparateur de milliers.
 * Exemple : formatPrix(275000) -> "275 000 GNF"
 */
export function formatPrix(
  montant: number,
  monnaie: MonnaieSupportee = MONNAIE
): string {
  const arrondi = Math.round(montant);
  const signe = arrondi < 0 ? '-' : '';
  const chiffres = Math.abs(arrondi).toString();
  const groupe = chiffres.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  if (monnaie === 'EUR') {
    return `${signe}${groupe} €`;
  }

  return `${signe}${groupe} ${monnaie}`;
}
