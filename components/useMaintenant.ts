'use client';

import { useEffect, useState } from 'react';

/** Heure courante, rafraîchie régulièrement. Vaut 0 avant l’affichage dans le navigateur. */
export function useMaintenant(intervalleMs: number): number {
  const [maintenant, setMaintenant] = useState(0);
  useEffect(() => {
    setMaintenant(Date.now());
    const minuteur = window.setInterval(() => setMaintenant(Date.now()), intervalleMs);
    return () => window.clearInterval(minuteur);
  }, [intervalleMs]);
  return maintenant;
}
