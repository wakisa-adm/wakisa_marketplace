// Commandes de départ (fictives), pour qu’aucun écran admin ne soit vide :
// 3 commandes clôturées et 1 litige ouvert. Construites avec les vraies règles du cycle de vie.
import { coutLivraison, palierPourQuantite } from './catalogue';
import {
  changerStatut,
  creerCommande,
  payerCommande,
  refuserCommande,
  remettreAuCoursier,
} from './commande';
import { accepterMission, partirEnLivraison, verifierCodeRemise } from './transport';
import type {
  Boutiquier,
  Commande,
  Paiement,
  Produit,
  TarifLivraison,
  Transporteur,
} from './types';

const DEPART: {
  id: string;
  lignes: { produitId: string; quantite: number }[];
  mode: Paiement['mode'];
  refus?: string;
  ilYaH: number;
}[] = [
  { id: 'cmd-demo-1', lignes: [{ produitId: 'prod-riz-brise-50', quantite: 12 }], mode: 'orange_money', ilYaH: 50 },
  // Commande panier (même grossiste) : sucre + farine, une seule livraison.
  {
    id: 'cmd-demo-2',
    lignes: [
      { produitId: 'prod-sucre-50', quantite: 5 },
      { produitId: 'prod-farine-50', quantite: 4 },
    ],
    mode: 'areeba',
    ilYaH: 26,
  },
  { id: 'cmd-demo-3', lignes: [{ produitId: 'prod-oignons-25', quantite: 1 }], mode: 'livraison', ilYaH: 8 },
  { id: 'cmd-demo-4', lignes: [{ produitId: 'prod-huile-20', quantite: 10 }], mode: 'orange_money', refus: 'Produit abîmé', ilYaH: 3 },
];

/** Étale les dates de l’historique (20 min entre chaque étape), sans sortir du mois. */
function dater(c: Commande, debut: number): Commande {
  const iso = (i: number) => new Date(debut + i * 20 * 60_000).toISOString();
  const historique = c.historique.map((h, i) => ({ ...h, date: iso(i) }));
  const fin = historique[historique.length - 1].date;
  const p = c.paiement;
  return {
    ...c,
    creeLe: iso(0),
    historique,
    codeRemise: c.codeRemise.valideLe ? { ...c.codeRemise, valideLe: fin } : c.codeRemise,
    paiement: p && {
      ...p,
      ...(p.vendeurPaye ? { vendeurPayeLe: fin } : {}),
      ...(p.transporteurPaye ? { transporteurPayeLe: fin } : {}),
    },
    litige: c.litige && { ...c.litige, ouvertLe: fin },
  };
}

export function commandesDeDepart(
  produits: Produit[],
  boutiquiers: Boutiquier[],
  transporteurs: Transporteur[],
  tarifs: TarifLivraison[]
): Commande[] {
  // Le 2e boutiquier : le boutiquier de la démo (le 1er) commence sans commande.
  const acheteur = boutiquiers[boutiquiers.length - 1];
  const maintenant = new Date();
  const debutMois = new Date(maintenant.getFullYear(), maintenant.getMonth(), 1).getTime();

  return DEPART.flatMap((d) => {
    const lignes = d.lignes.flatMap((l) => {
      const produit = produits.find((p) => p.id === l.produitId);
      return produit
        ? [{ produit, quantite: l.quantite, prixUnitaire: palierPourQuantite(produit, l.quantite).prixUnitaire }]
        : [];
    });
    if (lignes.length === 0) return [];
    const poids = lignes.reduce((t, l) => t + l.quantite * l.produit.poidsUnitaireKg, 0);
    const livraison = coutLivraison(tarifs, acheteur.commune, poids);
    let c: Commande = {
      ...creerCommande({
        boutiquierId: acheteur.id,
        vendeurId: lignes[0].produit.vendeurId,
        lignes,
        fraisLivraison: livraison?.montant ?? 0,
        commune: acheteur.commune,
        adresseRepere: acheteur.repere,
      }),
      id: d.id,
    };
    c = payerCommande(c, d.mode);
    c = changerStatut(c, 'preparee');
    c = remettreAuCoursier(c);
    c = accepterMission(c, transporteurs);
    c = partirEnLivraison(c);
    c = d.refus
      ? refuserCommande(c, d.refus)
      : verifierCodeRemise(c, c.codeRemise.code).commande;
    return [dater(c, Math.max(maintenant.getTime() - d.ilYaH * 3_600_000, debutMois + 60_000))];
  });
}
