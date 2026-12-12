'use client';

import { useEffect, useRef } from 'react';
import { Bouton } from '@/components/Bouton';
import { DUREE_SCAN_DEMO_MS } from '@/lib/reglages';

/** Faux viseur de caméra : valide tout seul après quelques secondes. */
export function Viseur({
  texte,
  onValide,
  onAnnuler,
}: {
  texte: string;
  onValide: () => void;
  onAnnuler: () => void;
}) {
  // Le minuteur part une seule fois, et appelle toujours la dernière version de onValide.
  const valider = useRef(onValide);
  valider.current = onValide;
  useEffect(() => {
    const minuteur = window.setTimeout(() => valider.current(), DUREE_SCAN_DEMO_MS);
    return () => window.clearTimeout(minuteur);
  }, []);

  return (
    <div className="space-y-3">
      <div className="rounded-xl bg-slate-900 text-white p-6 text-center space-y-4">
        <p className="text-xs font-bold uppercase text-amber-300">
          Démo · aucune caméra n’est utilisée
        </p>
        <div className="relative mx-auto w-48 h-48" aria-hidden="true">
          <span className="absolute left-0 top-0 w-10 h-10 border-l-4 border-t-4 border-white" />
          <span className="absolute right-0 top-0 w-10 h-10 border-r-4 border-t-4 border-white" />
          <span className="absolute left-0 bottom-0 w-10 h-10 border-l-4 border-b-4 border-white" />
          <span className="absolute right-0 bottom-0 w-10 h-10 border-r-4 border-b-4 border-white" />
          <span className="absolute inset-x-4 top-1/2 h-0.5 bg-emerald-400" />
        </div>
        <p role="status" className="text-sm">
          {texte}
        </p>
      </div>
      <Bouton variante="secondaire" onClick={onAnnuler}>
        Annuler
      </Bouton>
    </div>
  );
}
