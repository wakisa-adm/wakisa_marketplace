export type ReglePaiementVendeur = 'au_code_remise' | 'au_scan_retrait';
export type MonnaieSupportee = 'GNF' | 'EUR' | 'XOF';

export const COMMISSION_GROS = 0.025; // 2,5 % (hypothèse du livre blanc : 2 à 3 %)
export const COMMISSION_DETAIL = 0.05; // 5 %, non utilisé dans ce prototype
export const DELAI_REPONSE_DEVIS_H = 24;
export const DELAI_LITIGE_H = 72;
export const DELAI_VERSEMENT_VENDEUR_H = 24;
export const REGLE_PAIEMENT_VENDEUR: ReglePaiementVendeur = 'au_code_remise';
export const MONNAIE: MonnaieSupportee = 'GNF';
export const NOM_PLATEFORME = 'Wakisa'; // nom affiché partout (nom de travail)
export const CODE_SMS_DEMO = '1234';
export const INDICATIF_PAYS = '+224'; // Guinée
export const SEUIL_MOTO_KG = 50; // moto si le poids total est inférieur à ce seuil
export const SEUIL_TRICYCLE_KG = 500; // tricycle jusqu'à ce poids, camionnette au-delà
export const SEUIL_LIVRAISON_A_CONVENIR_KG = 1500; // au-delà : livraison à convenir avec le vendeur
export const GROSSISTE_DEMO_ID = 'grossiste-a'; // grossiste connecté en démo
export const DELAIS_PREPARATION_H = [12, 24, 48, 72]; // choix proposés au grossiste
/** Réponses simulées : apparition, écart avec le prix catalogue, délai de préparation. */
export const OFFRES_FACTICES = [
  { apresMs: 3000, coefficientPrix: 0.99, delaiPreparationH: 48 },
  { apresMs: 7000, coefficientPrix: 1.015, delaiPreparationH: 24 },
];
/** Unités de vente proposées au grossiste, avec le poids prérempli d’une unité. */
export const UNITES_PRODUIT = [
  { unite: 'sac', poidsKg: 50 },
  { unite: 'carton', poidsKg: 10 },
  { unite: 'bidon', poidsKg: 19 },
];
export const NB_PALIERS_MAX = 3;
export const DUREE_SCAN_DEMO_MS = 2000;
