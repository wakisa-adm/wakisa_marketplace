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
  chargerEtatDemo,
  creerEtatInitial,
  reinitialiserDemo as reinitialiserStorage,
  sauvegarderEtatDemo,
} from '@/lib/etat-demo';
import type { EtatDemo, RoleDemo } from '@/lib/types';

interface ContexteEtatDemo {
  etat: EtatDemo;
  pret: boolean;
  mettreAJourEtat: (transform: (precedent: EtatDemo) => EtatDemo) => void;
  changerRole: (role: RoleDemo) => void;
  connecter: (telephone: string, role: RoleDemo) => void;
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
