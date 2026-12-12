import boutiquiersData from '@/data/boutiquiers.json';
import dossiersVerificationData from '@/data/dossiers-verification.json';
import grossistesData from '@/data/grossistes.json';
import produitsData from '@/data/produits.json';
import tarifsLivraisonData from '@/data/tarifs-livraison.json';
import transporteursData from '@/data/transporteurs.json';
import { commandesDeDepart } from './depart';
import type {
  Boutiquier,
  DossierVerification,
  EtatDemo,
  Produit,
  RoleDemo,
  TarifLivraison,
  Transporteur,
  Vendeur,
} from './types';

export const CLE_STORAGE_DEMO = 'wakisa_demo_etat_v1';
const VERSION_ETAT = 4; // 4 : commandes à plusieurs lignes et panier

function cloner<T>(valeur: T): T {
  return JSON.parse(JSON.stringify(valeur)) as T;
}

export function creerEtatInitial(): EtatDemo {
  const boutiquiers = cloner(boutiquiersData as Boutiquier[]);
  const transporteurs = cloner(transporteursData as Transporteur[]);
  const produits = cloner(produitsData as Produit[]);
  const tarifsLivraison = cloner(tarifsLivraisonData as TarifLivraison[]);
  return {
    version: VERSION_ETAT,
    roleActif: 'boutiquier',
    connecte: false,
    telephoneConnecte: '',
    communeLivraison: 'Ratoma',
    grossistes: cloner(grossistesData as Vendeur[]),
    boutiquiers,
    transporteurs,
    produits,
    tarifsLivraison,
    dossiersVerification: cloner(
      dossiersVerificationData as DossierVerification[]
    ),
    demandesDevis: [],
    offresDevis: [],
    commandes: commandesDeDepart(produits, boutiquiers, transporteurs, tarifsLivraison),
    missionsRefusees: [],
    panier: null,
  };
}

export function chargerEtatDemo(): EtatDemo {
  if (typeof window === 'undefined') {
    return creerEtatInitial();
  }

  try {
    const brut = window.localStorage.getItem(CLE_STORAGE_DEMO);
    if (!brut) {
      const initial = creerEtatInitial();
      sauvegarderEtatDemo(initial);
      return initial;
    }

    const parse = JSON.parse(brut) as Partial<EtatDemo>;
    if (parse.version !== VERSION_ETAT || !Array.isArray(parse.produits)) {
      const initial = creerEtatInitial();
      sauvegarderEtatDemo(initial);
      return initial;
    }

    return {
      ...creerEtatInitial(),
      ...parse,
    };
  } catch {
    return creerEtatInitial();
  }
}

export function sauvegarderEtatDemo(etat: EtatDemo): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(CLE_STORAGE_DEMO, JSON.stringify(etat));
  } catch {
    // Ignore les erreurs de quota localStorage en mode privé
  }
}

export function reinitialiserDemo(): EtatDemo {
  const initial = creerEtatInitial();
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(CLE_STORAGE_DEMO);
    } catch {
      // Ignore
    }
    sauvegarderEtatDemo(initial);
  }
  return initial;
}

export function changerRoleDemo(role: RoleDemo): EtatDemo {
  const courant = chargerEtatDemo();
  const suivant: EtatDemo = {
    ...courant,
    roleActif: role,
  };
  sauvegarderEtatDemo(suivant);
  return suivant;
}
