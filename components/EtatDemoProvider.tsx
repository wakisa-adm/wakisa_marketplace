'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { creerCommande as construireCommande } from '@/lib/commande';
import {
  chargerEtatDemo,
  creerEtatInitial,
  reinitialiserDemo as reinitialiserStorage,
  sauvegarderEtatDemo,
} from '@/lib/etat-demo';
import type { CommuneConakry, EtatDemo, Produit, RoleDemo } from '@/lib/types';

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
