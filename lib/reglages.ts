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
export const SEUIL_LIVRAISON_SUR_DEVIS_KG = 1500; // au-delà : plusieurs voyages, livraison sur devis
