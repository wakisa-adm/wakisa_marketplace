import type { MonnaieSupportee } from './reglages';

export type RoleDemo = 'boutiquier' | 'grossiste' | 'transporteur' | 'admin';

export type CommuneConakry =
  | 'Kaloum'
  | 'Dixinn'
  | 'Matam'
  | 'Ratoma'
  | 'Matoto';

export type TypeVehicule = 'moto' | 'tricycle' | 'camionnette';

export type CategorieProduit =
  | 'riz'
  | 'sucre'
  | 'huile'
  | 'farine'
  | 'oignons'
  | 'lait'
  | 'tomate';

export type StatutCommande =
  | 'creee'
  | 'payee'
  | 'a_payer_livraison'
  | 'preparee'
  | 'remise_coursier'
  | 'en_route'
  | 'livree'
  | 'cloturee'
  | 'refusee'
  | 'litige';

export interface Utilisateur {
  id: string;
  nom: string;
  telephone: string;
  role: RoleDemo;
  quartier: string;
  commune: CommuneConakry;
  fictif: true;
}

export interface Vendeur {
  id: string;
  nom: string;
  quartier: string;
  commune: CommuneConakry;
  telephone: string;
  verifie: boolean;
  categories: CategorieProduit[];
  mobileMoney: 'Orange Money' | 'Areeba';
  description: string;
  fictif: true;
}

export interface Boutiquier {
  id: string;
  nom: string;
  boutique: string;
  quartier: string;
  commune: CommuneConakry;
  telephone: string;
  repere: string;
  fictif: true;
}

export interface Transporteur {
  id: string;
  nom: string;
  telephone: string;
  vehicule: TypeVehicule;
  chargeMaxKg: number;
  zone: string;
  mobileMoney: 'Orange Money' | 'Areeba';
  fictif: true;
}

export interface PalierPrix {
  libelle: string;
  unite: string;
  quantiteMin: number;
  quantiteMax: number | null;
  prixUnitaire: number;
}

export interface Produit {
  id: string;
  nom: string;
  categorie: CategorieProduit;
  vendeurId: string;
  unite: string;
  poidsUnitaireKg: number;
  quantiteMin: number;
  monnaie: MonnaieSupportee;
  image: string;
  /** Photo ajoutée par le grossiste (simulée : aucun fichier). */
  photoSimulee?: boolean;
  description: string;
  paliers: PalierPrix[];
  fictif: true;
}

export interface TarifLivraison {
  commune: CommuneConakry;
  moto: number; // < 50 kg
  tricycle: number; // jusqu'à 500 kg
  camionnette: number; // > 500 kg
  fictif: true;
}

export interface DossierVerification {
  id: string;
  nomEntreprise: string;
  responsable: string;
  quartier: string;
  commune: CommuneConakry;
  telephone: string;
  pieceIdentite: string;
  photoDepot: string;
  mobileMoney: string;
  statut: 'en_attente' | 'valide' | 'refuse';
  dateSoumission: string;
  fictif: true;
}

export interface DemandeDevis {
  id: string;
  boutiquierId: string;
  produitId: string;
  produitNom: string;
  quantite: number;
  unite: string;
  commune: CommuneConakry;
  dateSouhaitee: string;
  creeLe: string;
  expireLe: string;
  statut: 'ouverte' | 'acceptee' | 'expiree';
  commandeId?: string;
}

export interface OffreDevis {
  id: string;
  demandeId: string;
  vendeurId: string;
  vendeurNom: string;
  prixTotal: number;
  delaiPreparationH: number;
  commission: number;
  montantNetVendeur: number;
  creeLe: string;
  /** Heure à partir de laquelle le boutiquier voit l’offre (réponse simulée). */
  visibleLe: string;
}

export interface CodeRemise {
  code: string;
  essaisRestants: number;
  valideLe?: string;
}

export interface Paiement {
  id: string;
  commandeId: string;
  mode: 'orange_money' | 'areeba' | 'livraison';
  montantTotal: number;
  commissionPlateforme: number;
  montantVendeur: number;
  montantTransporteur: number;
  vendeurPaye: boolean;
  vendeurPayeLe?: string;
  transporteurPaye: boolean;
  transporteurPayeLe?: string;
  statut: 'en_attente' | 'confirme' | 'rembourse';
  simule: true;
}

export interface Transport {
  id: string;
  commandeId: string;
  transporteurId?: string;
  depart: string;
  arriveeCommune: CommuneConakry;
  adresseLivraison: string;
  poidsTotalKg: number;
  vehicule: TypeVehicule;
  tarif: number;
  statut: 'propose' | 'accepte' | 'en_route' | 'livre' | 'annule';
}

export interface Litige {
  id: string;
  commandeId: string;
  motif: string;
  photoSimulee: string;
  ouvertLe: string;
  decision?: 'rembourser_acheteur' | 'annuler_commande' | 'payer_vendeur';
  trancheLe?: string;
}

export interface HistoriqueStatut {
  statut: StatutCommande;
  date: string;
  note?: string;
}

/** Une ligne de commande : un produit, sa quantité et le prix de son palier (figé). */
export interface LigneCommande {
  produitId: string;
  produitNom: string;
  quantite: number;
  unite: string;
  prixUnitaire: number;
  sousTotal: number;
  poidsKg: number;
}

/** Panier : un seul grossiste. Les prix sont recalculés jusqu’à la commande. */
export interface Panier {
  vendeurId: string;
  lignes: { produitId: string; quantite: number }[];
}

export interface Commande {
  id: string;
  boutiquierId: string;
  vendeurId: string;
  /** Une ligne par produit (commande panier), ou une seule (devis). */
  lignes: LigneCommande[];
  /** Total des marchandises : la commission s’applique sur ce montant seulement. */
  sousTotal: number;
  fraisLivraison: number;
  total: number;
  commune: CommuneConakry;
  adresseRepere: string;
  poidsTotalKg: number;
  statut: StatutCommande;
  historique: HistoriqueStatut[];
  codeRemise: CodeRemise;
  /** Commande née d’un devis : sousTotal est le prix de l’offre. */
  offreId?: string;
  /** Livraison à convenir avec le vendeur : fraisLivraison vaut 0 et ne doit pas s’afficher. */
  livraisonAConvenir?: boolean;
  paiement?: Paiement;
  transport?: Transport;
  litige?: Litige;
  creeLe: string;
}

export interface EtatDemo {
  version: number;
  roleActif: RoleDemo;
  connecte: boolean;
  telephoneConnecte: string;
  communeLivraison: CommuneConakry;
  grossistes: Vendeur[];
  boutiquiers: Boutiquier[];
  transporteurs: Transporteur[];
  produits: Produit[];
  tarifsLivraison: TarifLivraison[];
  dossiersVerification: DossierVerification[];
  demandesDevis: DemandeDevis[];
  offresDevis: OffreDevis[];
  commandes: Commande[];
  /** Missions que le transporteur a refusées (identifiants de commande). */
  missionsRefusees: string[];
  /** Panier du boutiquier de la démo (un seul grossiste), ou null s’il est vide. */
  panier: Panier | null;
}
