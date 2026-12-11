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
  creerCommande as construireCommande,
  payerCommande as payer,
  refuserCommande as refuser,
  simulerArriveeCoursier as simuler,
} from '@/lib/commande';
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
  creerCommande: (
    produit: Produit,
    quantite: number,
    prixUnitaire: number,
    fraisLivraison: number
  ) => string;
  payerCommande: (id: string, mode: Paiement['mode']) => void;
  refuserCommande: (id: string, motif: string) => void;
  simulerArriveeCoursier: (id: string) => void;
  reinitialiserDemo: () => void;
}

const EtatDemoContext = createContext<ContexteEtatDemo | null>(null);

export function EtatDemoProvider({ children }: { children: ReactNode }) {
  const [etat, setEtat] = useState<EtatDemo>(() => creerEtatInitial());
  const [pret, setPret] = useState(false);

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

  const creerCommande = useCallback(
    (
      produit: Produit,
      quantite: number,
      prixUnitaire: number,
      fraisLivraison: number
    ) => {
      const boutiquier = etat.boutiquiers[0];
      const commande = construireCommande({
        boutiquierId: boutiquier.id,
        produit,
        quantite,
        prixUnitaire,
        fraisLivraison,
        commune: etat.communeLivraison,
        adresseRepere: boutiquier.repere,
      });
      mettreAJourEtat((precedent) => ({
        ...precedent,
        commandes: [...precedent.commandes, commande],
      }));
      return commande.id;
    },
    [etat.boutiquiers, etat.communeLivraison, mettreAJourEtat]
  );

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

  const reinitialiserDemo = useCallback(() => {
    const initial = reinitialiserStorage();
    setEtat(initial);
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
        creerCommande,
        payerCommande,
        refuserCommande,
        simulerArriveeCoursier,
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
