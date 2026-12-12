import { INDICATIF_PAYS, MONNAIE, type MonnaieSupportee } from './reglages';

/**
 * Valide un numéro guinéen (9 chiffres commençant par 6, avec ou sans +224).
 * Renvoie les 9 chiffres, ou null si le numéro n'est pas valable.
 */
export function normaliserTelephone(saisie: string): string | null {
  let chiffres = saisie.replace(/[^\d+]/g, '');
  const indicatif = INDICATIF_PAYS.replace('+', '');
  if (chiffres.startsWith('+' + indicatif)) {
    chiffres = chiffres.slice(indicatif.length + 1);
  } else if (chiffres.startsWith('00' + indicatif)) {
    chiffres = chiffres.slice(indicatif.length + 2);
  }
  return /^6\d{8}$/.test(chiffres) ? chiffres : null;
}

/** "620000101" -> "+224 620 00 01 01" */
export function formatTelephone(chiffres: string): string {
  const m = chiffres.match(/^(\d{3})(\d{2})(\d{2})(\d{2})$/);
  return m ? `${INDICATIF_PAYS} ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : chiffres;
}

/** Chiffres groupés par milliers avec une espace : 1650 -> "1 650". */
function grouperMilliers(nombre: number): string {
  return nombre.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

/**
 * Formate un poids comme les prix, avec une espace pour les milliers.
 * Exemple : formatPoids(1650) -> "1 650 kg"
 */
export function formatPoids(kg: number): string {
  return `${grouperMilliers(Math.round(kg))} kg`;
}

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
  const groupe = grouperMilliers(Number(chiffres));

  if (monnaie === 'EUR') {
    return `${signe}${groupe} €`;
  }

  return `${signe}${groupe} ${monnaie}`;
}

/** « 12/12 à 14 h 05 » */
export function formatDateHeure(iso: string): string {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)} à ${p(d.getHours())} h ${p(d.getMinutes())}`;
}
