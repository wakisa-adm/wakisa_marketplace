// Saisie d’un produit par le grossiste : contrôle et construction des paliers.
import { quantiteAvecUnite } from './catalogue';
import type { PalierPrix } from './types';

export interface SaisiePalier {
  quantite: string;
  prix: string;
}

/** Renvoie le premier problème trouvé, en français simple, ou null. */
export function verifierProduit(
  nom: string,
  poidsKg: number,
  paliers: SaisiePalier[]
): string | null {
  if (nom.trim() === '') return 'Écrivez le nom du produit.';
  if (!(poidsKg > 0)) return 'Écrivez le poids d’une unité.';
  let precedente = 0;
  for (const [i, palier] of paliers.entries()) {
    const quantite = Number(palier.quantite);
    if (!Number.isInteger(quantite) || quantite < 1) {
      return `Palier ${i + 1} : écrivez la quantité minimum.`;
    }
    if (quantite <= precedente) {
      return `Palier ${i + 1} : la quantité doit être plus grande que ${precedente}.`;
    }
    if (!(Number(palier.prix) > 0)) return `Palier ${i + 1} : écrivez le prix.`;
    precedente = quantite;
  }
  return null;
}

/**
 * Construit les paliers à partir d’une saisie déjà contrôlée. Un nom existant
 * (ex. « Palette (50 sacs et +) ») est gardé tant que sa quantité ne change pas.
 */
export function construirePaliers(
  saisies: SaisiePalier[],
  unite: string,
  anciens: PalierPrix[] = []
): PalierPrix[] {
  return saisies.map((saisie, i) => {
    const quantiteMin = Number(saisie.quantite);
    const suivant = saisies[i + 1];
    const ancien = anciens.find(
      (p) => p.quantiteMin === quantiteMin && p.unite === unite
    );
    const nomUnite = unite.charAt(0).toUpperCase() + unite.slice(1);
    const libelle =
      i > 0
        ? `${quantiteAvecUnite(quantiteMin, unite)} et +`
        : quantiteMin > 1
          ? `${nomUnite} (dès ${quantiteMin})`
          : nomUnite;
    return {
      libelle: ancien?.libelle ?? libelle,
      unite,
      quantiteMin,
      quantiteMax: suivant ? Number(suivant.quantite) - 1 : null,
      prixUnitaire: Number(saisie.prix),
    };
  });
}
