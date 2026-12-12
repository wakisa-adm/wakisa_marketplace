'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  changerStatut,
  creerCommande as construireCommande,
  payerCommande as payer,
  refuserCommande as refuser,
  remettreAuCoursier as remettre,
  simulerArriveeCoursier as simuler,
} from '@/lib/commande';
import { coutLivraison } from '@/lib/catalogue';
import {
  estEnConflit,
  mettreDansPanier,
  resumerPanier,
  retirerDuPanier as retirerLigne,
} from '@/lib/panier';
import { trancherLitige as trancher, type DecisionLitige } from '@/lib/admin';
import {
  accepterMission as accepter,
  partirEnLivraison,
  scannerRemise,
  verifierCodeRemise,
  type ResultatCode,
} from '@/lib/transport';
import {
  creerDemande,
  creerOffre,
  offresFactices,
  peutRepondre,
} from '@/lib/devis';
import { GROSSISTE_DEMO_ID } from '@/lib/reglages';
import {
  chargerEtatDemo,
  creerEtatInitial,
  reinitialiserDemo as reinitialiserStorage,
  sauvegarderEtatDemo,
} from '@/lib/etat-demo';
import type {
  Commande,
  CommuneConakry,
  EtatDemo,
  Paiement,
  Produit,
  RoleDemo,
} from '@/lib/types';

interface ContexteEtatDemo {
  etat: EtatDemo;
  pret: boolean;
  mettreAJourEtat: (transform: (precedent: EtatDemo) => EtatDemo) => void;
  changerRole: (role: RoleDemo) => void;
  connecter: (telephone: string, role: RoleDemo) => void;
  definirCommune: (commune: CommuneConakry) => void;
  /** Ajoute ou remplace la quantité. false si le produit vient d’un autre grossiste. */
  mettreAuPanier: (produit: Produit, quantite: number) => boolean;
  retirerDuPanier: (produitId: string) => void;
  viderPanier: () => void;
  /** Crée la commande du panier et vide le panier. null si impossible (ex. plus de 1 500 kg). */
  commanderPanier: () => string | null;
  payerCommande: (id: string, mode: Paiement['mode']) => void;
  refuserCommande: (id: string, motif: string) => void;
  publierDemande: (
    produit: Produit,
    quantite: number,
    commune: CommuneConakry,
    dateSouhaitee: string
  ) => string;
  repondreDevis: (demandeId: string, prixTotal: number, delaiH: number) => void;
  choisirOffre: (offreId: string) => string | null;
  enregistrerProduit: (produit: Produit) => void;
  marquerPrete: (id: string) => void;
  remettreAuCoursier: (id: string) => void;
  accepterMission: (id: string) => void;
  refuserMission: (id: string) => void;
  partirMission: (id: string) => void;
  saisirCode: (id: string, code: string) => ResultatCode;
  validerParScan: (id: string) => ResultatCode;
  /** Photos de remise : en mémoire seulement, perdues au rechargement. */
  photosRemise: Record<string, string>;
  definirPhotoRemise: (id: string, photo: string) => void;
  trancherLitige: (id: string, decision: DecisionLitige) => void;
  deciderDossier: (id: string, statut: 'valide' | 'refuse') => void;
  simulerArriveeCoursier: (id: string) => void;
  reinitialiserDemo: () => void;
}

const EtatDemoContext = createContext<ContexteEtatDemo | null>(null);

export function EtatDemoProvider({ children }: { children: ReactNode }) {
  const [etat, setEtat] = useState<EtatDemo>(() => creerEtatInitial());
  const [pret, setPret] = useState(false);
  // Hors de `etat` : les photos ne vont jamais dans le localStorage.
  const [photosRemise, setPhotosRemise] = useState<Record<string, string>>({});

  useEffect(() => {
    setEtat(chargerEtatDemo());
    setPret(true);
  }, []);

  const mettreAJourEtat = useCallback(
    (transform: (precedent: EtatDemo) => EtatDemo) => {
      setEtat((precedent) => {
        const suivant = transform(precedent);
        sauvegarderEtatDemo(suivant);
        return suivant;
      });
    },
    []
  );

  const changerRole = useCallback(
    (role: RoleDemo) => {
      mettreAJourEtat((precedent) => ({
        ...precedent,
        roleActif: role,
      }));
    },
    [mettreAJourEtat]
  );

  const connecter = useCallback(
    (telephone: string, role: RoleDemo) => {
      mettreAJourEtat((precedent) => ({
        ...precedent,
        connecte: true,
        telephoneConnecte: telephone,
        roleActif: role,
      }));
    },
    [mettreAJourEtat]
  );

  const definirCommune = useCallback(
    (commune: CommuneConakry) => {
      mettreAJourEtat((precedent) => ({
        ...precedent,
        communeLivraison: commune,
      }));
    },
    [mettreAJourEtat]
  );

  const mettreAuPanier = useCallback(
    (produit: Produit, quantite: number) => {
      if (estEnConflit(etat.panier, produit)) return false;
      mettreAJourEtat((precedent) => ({
        ...precedent,
        panier: mettreDansPanier(precedent.panier, produit, quantite),
      }));
      return true;
    },
    [etat.panier, mettreAJourEtat]
  );

  const retirerDuPanier = useCallback(
    (produitId: string) =>
      mettreAJourEtat((precedent) => ({
        ...precedent,
        panier: retirerLigne(precedent.panier, produitId),
      })),
    [mettreAJourEtat]
  );

  const viderPanier = useCallback(
    () => mettreAJourEtat((precedent) => ({ ...precedent, panier: null })),
    [mettreAJourEtat]
  );

  const commanderPanier = useCallback(() => {
    const panier = etat.panier;
    if (!panier) return null;
    const resume = resumerPanier(
      panier,
      etat.produits,
      etat.tarifsLivraison,
      etat.communeLivraison
    );
    const quantitesValides = resume.lignes.every(
      (l) => l.quantite >= l.produit.quantiteMin
    );
    if (resume.lignes.length === 0 || !resume.livraison || !quantitesValides) return null;
    const boutiquier = etat.boutiquiers[0];
    const commande = construireCommande({
      boutiquierId: boutiquier.id,
      vendeurId: panier.vendeurId,
      lignes: resume.lignes.map((l) => ({
        produit: l.produit,
        quantite: l.quantite,
        prixUnitaire: l.palier.prixUnitaire,
      })),
      fraisLivraison: resume.livraison.montant,
      commune: etat.communeLivraison,
      adresseRepere: boutiquier.repere,
    });
    mettreAJourEtat((precedent) => ({
      ...precedent,
      commandes: [...precedent.commandes, commande],
      panier: null,
    }));
    return commande.id;
  }, [
    etat.panier,
    etat.produits,
    etat.tarifsLivraison,
    etat.communeLivraison,
    etat.boutiquiers,
    mettreAJourEtat,
  ]);

  const modifierCommande = useCallback(
    (id: string, transform: (c: Commande) => Commande) => {
      mettreAJourEtat((precedent) => ({
        ...precedent,
        commandes: precedent.commandes.map((c) => {
          if (c.id !== id) return c;
          try {
            return transform(c);
          } catch {
            return c; // transition refusée par changerStatut()
          }
        }),
      }));
    },
    [mettreAJourEtat]
  );

  const payerCommande = useCallback(
    (id: string, mode: Paiement['mode']) =>
      modifierCommande(id, (c) => payer(c, mode)),
    [modifierCommande]
  );
  const refuserCommande = useCallback(
    (id: string, motif: string) => modifierCommande(id, (c) => refuser(c, motif)),
    [modifierCommande]
  );
  const simulerArriveeCoursier = useCallback(
    (id: string) => modifierCommande(id, simuler),
    [modifierCommande]
  );

  const publierDemande = useCallback(
    (
      produit: Produit,
      quantite: number,
      commune: CommuneConakry,
      dateSouhaitee: string
    ) => {
      const demande = creerDemande({
        boutiquierId: etat.boutiquiers[0].id,
        produit,
        quantite,
        commune,
        dateSouhaitee,
      });
      const offres = offresFactices(demande, produit, etat.grossistes);
      mettreAJourEtat((precedent) => ({
        ...precedent,
        communeLivraison: commune,
        demandesDevis: [...precedent.demandesDevis, demande],
        offresDevis: [...precedent.offresDevis, ...offres],
      }));
      return demande.id;
    },
    [etat.boutiquiers, etat.grossistes, mettreAJourEtat]
  );

  const repondreDevis = useCallback(
    (demandeId: string, prixTotal: number, delaiH: number) => {
      mettreAJourEtat((precedent) => {
        const demande = precedent.demandesDevis.find((d) => d.id === demandeId);
        const vendeur = precedent.grossistes.find((v) => v.id === GROSSISTE_DEMO_ID);
        if (!demande || !vendeur || !peutRepondre(demande, precedent.offresDevis)) {
          return precedent;
        }
        const offre = creerOffre(demande.id, vendeur, prixTotal, delaiH);
        return { ...precedent, offresDevis: [...precedent.offresDevis, offre] };
      });
    },
    [mettreAJourEtat]
  );

  const choisirOffre = useCallback(
    (offreId: string) => {
      const offre = etat.offresDevis.find((o) => o.id === offreId);
      const demande = etat.demandesDevis.find((d) => d.id === offre?.demandeId);
      const produit = etat.produits.find((p) => p.id === demande?.produitId);
      if (!offre || !demande || !produit || demande.statut !== 'ouverte') return null;

      const boutiquier = etat.boutiquiers[0];
      const livraison = coutLivraison(
        etat.tarifsLivraison,
        demande.commune,
        demande.quantite * produit.poidsUnitaireKg
      );
      // Commande séparée : le panier en cours n’est pas touché.
      const commande = construireCommande({
        boutiquierId: boutiquier.id,
        vendeurId: offre.vendeurId,
        lignes: [
          {
            produit,
            quantite: demande.quantite,
            prixUnitaire: Math.round(offre.prixTotal / demande.quantite),
          },
        ],
        fraisLivraison: livraison?.montant ?? 0,
        livraisonAConvenir: livraison === null,
        offre: { id: offre.id, prixTotal: offre.prixTotal },
        commune: demande.commune,
        adresseRepere: boutiquier.repere,
      });
      mettreAJourEtat((precedent) => ({
        ...precedent,
        commandes: [...precedent.commandes, commande],
        demandesDevis: precedent.demandesDevis.map((d) =>
          d.id === demande.id
            ? { ...d, statut: 'acceptee' as const, commandeId: commande.id }
            : d
        ),
      }));
      return commande.id;
    },
    [etat, mettreAJourEtat]
  );

  const enregistrerProduit = useCallback(
    (produit: Produit) => {
      mettreAJourEtat((precedent) => {
        const existe = precedent.produits.some((p) => p.id === produit.id);
        return {
          ...precedent,
          produits: existe
            ? precedent.produits.map((p) => (p.id === produit.id ? produit : p))
            : [...precedent.produits, produit],
          // Une nouvelle catégorie vendue : le grossiste reçoit aussi ses devis.
          grossistes: precedent.grossistes.map((v) =>
            v.id === produit.vendeurId && !v.categories.includes(produit.categorie)
              ? { ...v, categories: [...v.categories, produit.categorie] }
              : v
          ),
        };
      });
    },
    [mettreAJourEtat]
  );
  const marquerPrete = useCallback(
    (id: string) => modifierCommande(id, (c) => changerStatut(c, 'preparee')),
    [modifierCommande]
  );
  const remettreAuCoursier = useCallback(
    (id: string) => modifierCommande(id, (c) => remettre(c)),
    [modifierCommande]
  );

  const accepterMission = useCallback(
    (id: string) =>
      modifierCommande(id, (c) => accepter(c, etat.transporteurs)),
    [modifierCommande, etat.transporteurs]
  );
  const refuserMission = useCallback(
    (id: string) =>
      mettreAJourEtat((precedent) => ({
        ...precedent,
        missionsRefusees: [...precedent.missionsRefusees, id],
      })),
    [mettreAJourEtat]
  );
  const partirMission = useCallback(
    (id: string) => modifierCommande(id, partirEnLivraison),
    [modifierCommande]
  );
  const saisirCode = useCallback(
    (id: string, code: string): ResultatCode => {
      const commande = etat.commandes.find((c) => c.id === id);
      if (!commande) return 'bloque';
      const { commande: suivante, resultat } = verifierCodeRemise(commande, code);
      modifierCommande(id, () => suivante);
      return resultat;
    },
    [etat.commandes, modifierCommande]
  );
  const validerParScan = useCallback(
    (id: string): ResultatCode => {
      const commande = etat.commandes.find((c) => c.id === id);
      if (!commande) return 'bloque';
      const { commande: suivante, resultat } = scannerRemise(commande);
      modifierCommande(id, () => suivante);
      return resultat;
    },
    [etat.commandes, modifierCommande]
  );

  const definirPhotoRemise = useCallback((id: string, photo: string) => {
    setPhotosRemise((precedent) => ({ ...precedent, [id]: photo }));
  }, []);

  const trancherLitige = useCallback(
    (id: string, decision: DecisionLitige) =>
      modifierCommande(id, (c) => trancher(c, decision)),
    [modifierCommande]
  );
  const deciderDossier = useCallback(
    (id: string, statut: 'valide' | 'refuse') =>
      mettreAJourEtat((precedent) => ({
        ...precedent,
        dossiersVerification: precedent.dossiersVerification.map((d) =>
          d.id === id ? { ...d, statut } : d
        ),
      })),
    [mettreAJourEtat]
  );

  const reinitialiserDemo = useCallback(() => {
    const initial = reinitialiserStorage();
    setEtat(initial);
    setPhotosRemise({});
  }, []);

  return (
    <EtatDemoContext.Provider
      value={{
        etat,
        pret,
        mettreAJourEtat,
        changerRole,
        connecter,
        definirCommune,
        mettreAuPanier,
        retirerDuPanier,
        viderPanier,
        commanderPanier,
        payerCommande,
        refuserCommande,
        simulerArriveeCoursier,
        publierDemande,
        repondreDevis,
        choisirOffre,
        enregistrerProduit,
        marquerPrete,
        remettreAuCoursier,
        accepterMission,
        refuserMission,
        partirMission,
        saisirCode,
        validerParScan,
        photosRemise,
        definirPhotoRemise,
        trancherLitige,
        deciderDossier,
        reinitialiserDemo,
      }}
    >
      {children}
    </EtatDemoContext.Provider>
  );
}

export function useEtatDemo(): ContexteEtatDemo {
  const ctx = useContext(EtatDemoContext);
  if (!ctx) {
    throw new Error('useEtatDemo doit être utilisé dans EtatDemoProvider.');
  }
  return ctx;
}
