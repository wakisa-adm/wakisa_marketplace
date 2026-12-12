// Panier : un seul grossiste, une commande, une livraison sur le poids total.
import { coutLivraison, palierPourQuantite } from './catalogue';
import type {
  CommuneConakry,
  Panier,
  PalierPrix,
  Produit,
  TarifLivraison,
  TypeVehicule,
} from './types';

export interface LignePanierCalculee {
  produit: Produit;
  quantite: number;
  palier: PalierPrix;
  sousTotal: number;
  poidsKg: number;
}

export interface ResumePanier {
  lignes: LignePanierCalculee[];
  sousTotal: number;
  poidsKg: number;
  /** null au-delà de 1 500 kg : livraison à convenir, commande bloquée. */
  livraison: { vehicule: TypeVehicule; montant: number } | null;
}

/** Chaque ligne avec le prix de son palier (prix dégressifs ligne par ligne). */
export function resumerPanier(
  panier: Panier | null,
  produits: Produit[],
  tarifs: TarifLivraison[],
  commune: CommuneConakry
): ResumePanier {
  const lignes = (panier?.lignes ?? []).flatMap((l) => {
    const produit = produits.find((p) => p.id === l.produitId);
    if (!produit) return [];
    const palier = palierPourQuantite(produit, l.quantite);
    return [
      {
        produit,
        quantite: l.quantite,
        palier,
        sousTotal: palier.prixUnitaire * l.quantite,
        poidsKg: l.quantite * produit.poidsUnitaireKg,
      },
    ];
  });
  const poidsKg = lignes.reduce((t, l) => t + l.poidsKg, 0);
  return {
    lignes,
    sousTotal: lignes.reduce((t, l) => t + l.sousTotal, 0),
    poidsKg,
    livraison: coutLivraison(tarifs, commune, poidsKg),
  };
}

export function quantiteDansPanier(panier: Panier | null, produitId: string): number | null {
  return panier?.lignes.find((l) => l.produitId === produitId)?.quantite ?? null;
}

/** Vrai si le produit vient d’un autre grossiste que celui du panier. */
export function estEnConflit(panier: Panier | null, produit: Produit): boolean {
  return !!panier && panier.lignes.length > 0 && panier.vendeurId !== produit.vendeurId;
}

/**
 * Ajoute le produit, ou REMPLACE sa quantité s’il y est déjà (jamais d’addition).
 * Refuse un autre grossiste et une quantité sous le minimum du produit.
 */
export function mettreDansPanier(
  panier: Panier | null,
  produit: Produit,
  quantite: number
): Panier | null {
  if (estEnConflit(panier, produit)) return panier;
  if (!Number.isInteger(quantite) || quantite < produit.quantiteMin) return panier;
  const lignes = panier?.lignes ?? [];
  const deja = lignes.some((l) => l.produitId === produit.id);
  return {
    vendeurId: produit.vendeurId,
    lignes: deja
      ? lignes.map((l) => (l.produitId === produit.id ? { ...l, quantite } : l))
      : [...lignes, { produitId: produit.id, quantite }],
  };
}

/** Retire une ligne. Un panier vide devient null. */
export function retirerDuPanier(panier: Panier | null, produitId: string): Panier | null {
  if (!panier) return null;
  const lignes = panier.lignes.filter((l) => l.produitId !== produitId);
  return lignes.length > 0 ? { ...panier, lignes } : null;
}
