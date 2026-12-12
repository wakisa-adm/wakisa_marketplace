import {
  SEUIL_LIVRAISON_A_CONVENIR_KG,
  SEUIL_MOTO_KG,
  SEUIL_TRICYCLE_KG,
} from './reglages';
import { formatPrix } from './format';
import type {
  CategorieProduit,
  CommuneConakry,
  PalierPrix,
  Produit,
  TarifLivraison,
  TypeVehicule,
} from './types';

export const COMMUNES: CommuneConakry[] = [
  'Kaloum',
  'Dixinn',
  'Matam',
  'Ratoma',
  'Matoto',
];

export const CATEGORIES: { id: CategorieProduit; libelle: string }[] = [
  { id: 'riz', libelle: 'Riz' },
  { id: 'sucre', libelle: 'Sucre' },
  { id: 'huile', libelle: 'Huile' },
  { id: 'farine', libelle: 'Farine' },
  { id: 'oignons', libelle: 'Oignons' },
  { id: 'lait', libelle: 'Lait' },
  { id: 'tomate', libelle: 'Tomate' },
];

export const LIBELLES_VEHICULE: Record<TypeVehicule, string> = {
  moto: 'moto',
  tricycle: 'tricycle',
  camionnette: 'camionnette',
};

/** Palier qui s'applique à la quantité choisie. */
export function palierPourQuantite(
  produit: Produit,
  quantite: number
): PalierPrix {
  const tries = [...produit.paliers].sort(
    (a, b) => a.quantiteMin - b.quantiteMin
  );
  let choisi = tries[0];
  for (const palier of tries) {
    if (quantite >= palier.quantiteMin) choisi = palier;
  }
  return choisi;
}

/** Message clair, ex. « Prix palette appliqué : 260 000 GNF le sac ». */
export function messagePalier(produit: Produit, palier: PalierPrix): string {
  const nom = palier.libelle.replace(/\s*\(.*\)\s*/, '').trim();
  const nomAffiche = /^\d/.test(nom) ? `« ${nom} »` : nom.toLowerCase();
  return `Prix ${nomAffiche} appliqué : ${formatPrix(
    palier.prixUnitaire,
    produit.monnaie
  )} le ${produit.unite}`;
}

export function prixLePlusBas(produit: Produit): number {
  return Math.min(...produit.paliers.map((p) => p.prixUnitaire));
}

export function choisirVehicule(poidsKg: number): TypeVehicule {
  if (poidsKg < SEUIL_MOTO_KG) return 'moto';
  if (poidsKg <= SEUIL_TRICYCLE_KG) return 'tricycle';
  return 'camionnette';
}

export const MESSAGE_LIVRAISON_A_CONVENIR = 'Livraison à convenir avec le vendeur';

export function livraisonAConvenir(poidsKg: number): boolean {
  return poidsKg > SEUIL_LIVRAISON_A_CONVENIR_KG;
}

/** « 1 sac », « 12 sacs ». */
export function quantiteAvecUnite(quantite: number, unite: string): string {
  return `${quantite} ${unite}${quantite > 1 ? 's' : ''}`;
}

export function coutLivraison(
  tarifs: TarifLivraison[],
  commune: CommuneConakry,
  poidsKg: number
): { vehicule: TypeVehicule; montant: number } | null {
  if (livraisonAConvenir(poidsKg)) return null;
  const vehicule = choisirVehicule(poidsKg);
  const tarif = tarifs.find((t) => t.commune === commune);
  return { vehicule, montant: tarif ? tarif[vehicule] : 0 };
}

function sansAccent(texte: string): string {
  return texte.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

export function filtrerProduits(
  produits: Produit[],
  recherche: string,
  categorie: CategorieProduit | 'tous'
): Produit[] {
  const q = sansAccent(recherche.trim());
  return produits.filter(
    (p) =>
      (categorie === 'tous' || p.categorie === categorie) &&
      (q === '' || sansAccent(p.nom).includes(q))
  );
}
