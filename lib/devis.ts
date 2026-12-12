// Devis : demande, offres (dont les réponses simulées), délai de réponse, commission.
import { palierPourQuantite } from './catalogue';
import {
  COMMISSION_GROS,
  DELAI_REPONSE_DEVIS_H,
  GROSSISTE_DEMO_ID,
  OFFRES_FACTICES,
} from './reglages';
import type {
  CommuneConakry,
  DemandeDevis,
  OffreDevis,
  Produit,
  Vendeur,
} from './types';

export function calculerCommission(montant: number): number {
  return Math.round(montant * COMMISSION_GROS);
}

export function creerDemande(p: {
  boutiquierId: string;
  produit: Produit;
  quantite: number;
  commune: CommuneConakry;
  dateSouhaitee: string;
}): DemandeDevis {
  const maintenant = Date.now();
  return {
    id: `dev-${maintenant}`,
    boutiquierId: p.boutiquierId,
    produitId: p.produit.id,
    produitNom: p.produit.nom,
    quantite: p.quantite,
    unite: p.produit.unite,
    commune: p.commune,
    dateSouhaitee: p.dateSouhaitee,
    creeLe: new Date(maintenant).toISOString(),
    expireLe: new Date(maintenant + DELAI_REPONSE_DEVIS_H * 3_600_000).toISOString(),
    statut: 'ouverte',
  };
}

export function creerOffre(
  demandeId: string,
  vendeur: Vendeur,
  prixTotal: number,
  delaiPreparationH: number,
  visibleApresMs = 0
): OffreDevis {
  const maintenant = Date.now();
  const commission = calculerCommission(prixTotal);
  return {
    id: `off-${demandeId}-${vendeur.id}`,
    demandeId,
    vendeurId: vendeur.id,
    vendeurNom: vendeur.nom,
    prixTotal,
    delaiPreparationH,
    commission,
    montantNetVendeur: prixTotal - commission,
    creeLe: new Date(maintenant).toISOString(),
    visibleLe: new Date(maintenant + visibleApresMs).toISOString(),
  };
}

/** Réponses simulées des autres grossistes qui vendent la catégorie demandée. */
export function offresFactices(
  demande: DemandeDevis,
  produit: Produit,
  grossistes: Vendeur[]
): OffreDevis[] {
  const reference =
    palierPourQuantite(produit, demande.quantite).prixUnitaire * demande.quantite;
  return grossistes
    .filter(
      (v) => v.id !== GROSSISTE_DEMO_ID && v.categories.includes(produit.categorie)
    )
    .slice(0, OFFRES_FACTICES.length)
    .map((vendeur, i) => {
      const reglage = OFFRES_FACTICES[i];
      const prix = Math.round((reference * reglage.coefficientPrix) / 1000) * 1000;
      return creerOffre(
        demande.id,
        vendeur,
        prix,
        reglage.delaiPreparationH,
        reglage.apresMs
      );
    });
}

export function estExpiree(demande: DemandeDevis, maintenant = Date.now()): boolean {
  return demande.statut === 'ouverte' && maintenant >= Date.parse(demande.expireLe);
}

/**
 * Dernière demande ouverte du boutiquier qui a des offres déjà visibles,
 * avec leur nombre. null s'il n'y en a pas (ou avant l'affichage : maintenant = 0).
 */
export function demandeAvecOffres(
  demandes: DemandeDevis[],
  offres: OffreDevis[],
  boutiquierId: string | undefined,
  maintenant: number
): { demande: DemandeDevis; nombre: number } | null {
  if (!boutiquierId || maintenant === 0) return null;
  const ouvertes = demandes
    .filter(
      (d) =>
        d.boutiquierId === boutiquierId &&
        d.statut === 'ouverte' &&
        !estExpiree(d, maintenant)
    )
    .sort((a, b) => b.creeLe.localeCompare(a.creeLe));
  for (const demande of ouvertes) {
    const nombre = offres.filter(
      (o) => o.demandeId === demande.id && Date.parse(o.visibleLe) <= maintenant
    ).length;
    if (nombre > 0) return { demande, nombre };
  }
  return null;
}

/** Vrai si le grossiste connecté peut encore répondre à cette demande. */
export function peutRepondre(demande: DemandeDevis, offres: OffreDevis[]): boolean {
  return (
    demande.statut === 'ouverte' &&
    !estExpiree(demande) &&
    !offres.some(
      (o) => o.demandeId === demande.id && o.vendeurId === GROSSISTE_DEMO_ID
    )
  );
}

/** « 23 h 59 min » */
export function formatTempsRestant(expireLe: string, maintenant: number): string {
  const minutes = Math.max(0, Math.floor((Date.parse(expireLe) - maintenant) / 60_000));
  const heures = Math.floor(minutes / 60);
  const reste = minutes % 60;
  return heures > 0 ? `${heures} h ${String(reste).padStart(2, '0')} min` : `${reste} min`;
}

/** « 2026-12-15 » -> « 15/12/2026 » */
export function formatDate(iso: string): string {
  return iso.split('-').reverse().join('/');
}
