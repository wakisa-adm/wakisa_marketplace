'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';
import { estAvantEnRoute } from '@/lib/commande';
import { useEtatDemo } from '@/components/EtatDemoProvider';
import { ESPACE_PAR_ROLE, roleDeLaPage } from '@/lib/roles';
import { NOM_PLATEFORME } from '@/lib/reglages';
import type { RoleDemo } from '@/lib/types';

const ROLES: { id: RoleDemo; libelle: string }[] = [
  { id: 'boutiquier', libelle: 'Boutiquier' },
  { id: 'grossiste', libelle: 'Grossiste' },
  { id: 'transporteur', libelle: 'Transporteur' },
  { id: 'admin', libelle: `Équipe ${NOM_PLATEFORME}` },
];

const PAGES_COMMANDE = ['/suivi', '/refus'];

/**
 * Raccourci de démo : visible seulement dans le bandeau, sur l'écran de suivi
 * d'une commande payée qui n'est pas encore en route.
 */
function RaccourciCoursier() {
  const pathname = usePathname();
  const id = useSearchParams().get('id');
  const { etat, simulerArriveeCoursier } = useEtatDemo();
  const commande = etat.commandes.find((c) => c.id === id);
  const chemin = pathname.replace(/\/$/, '');

  if (
    !commande ||
    !PAGES_COMMANDE.includes(chemin) ||
    commande.statut === 'creee' ||
    !estAvantEnRoute(commande.statut)
  ) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => simulerArriveeCoursier(commande.id)}
      className="basis-full rounded border border-amber-500 bg-white px-2.5 py-1.5 text-xs font-semibold text-amber-950 hover:bg-amber-50 active:bg-amber-200 cursor-pointer"
    >
      Simuler l’arrivée du coursier
    </button>
  );
}

/** Aide de démo : sur l’écran de saisie du code seulement, montre le code de l’acheteur. */
function VoirCode() {
  const pathname = usePathname();
  const id = useSearchParams().get('id');
  const { etat } = useEtatDemo();
  const [visible, setVisible] = useState(false);
  const commande = etat.commandes.find((c) => c.id === id);

  if (
    !commande ||
    pathname.replace(/\/$/, '') !== '/transporteur/code' ||
    commande.statut !== 'en_route'
  ) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => setVisible((v) => !v)}
      className="basis-full rounded border border-amber-500 bg-white px-2.5 py-1.5 text-xs font-semibold text-amber-950 hover:bg-amber-50 active:bg-amber-200 cursor-pointer"
    >
      {visible
        ? `Code de l’acheteur : ${commande.codeRemise.code}`
        : 'Démo : voir le code de l’acheteur'}
    </button>
  );
}

export function BandeauDemo() {
  const { etat, pret, changerRole, reinitialiserDemo } = useEtatDemo();
  const [messageReset, setMessageReset] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  // Le rôle suit la page : un lien partagé ouvre le bon rôle dans le bandeau.
  // On n'agit qu'à l'arrivée sur une page, pour ne pas contredire le menu.
  const roleActif = useRef(etat.roleActif);
  roleActif.current = etat.roleActif;
  useEffect(() => {
    const roleImpose = roleDeLaPage(pathname);
    if (pret && roleImpose && roleImpose !== roleActif.current) {
      changerRole(roleImpose);
    }
  }, [pret, pathname, changerRole]);

  function handleRole(role: RoleDemo) {
    changerRole(role);
    router.push(ESPACE_PAR_ROLE[role]);
  }

  function handleReset() {
    reinitialiserDemo();
    router.push('/');
    setMessageReset(true);
    window.setTimeout(() => setMessageReset(false), 2000);
  }

  return (
    <div
      role="region"
      aria-label="Barre du mode démonstration"
      className="bg-amber-100 border-b border-amber-300 text-amber-950 px-3 py-2 text-xs"
    >
      <div className="max-w-lg mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-block rounded bg-amber-300 px-1.5 py-0.5 font-bold uppercase tracking-wide text-[11px] text-amber-950 shrink-0">
            Démo
          </span>
          <label htmlFor="select-role-demo" className="sr-only">
            Changer de rôle
          </label>
          <select
            id="select-role-demo"
            value={etat.roleActif}
            onChange={(e) => handleRole(e.target.value as RoleDemo)}
            className="bg-white border border-amber-400 rounded px-2 py-1 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
          >
            {ROLES.map((role) => (
              <option key={role.id} value={role.id}>
                Rôle : {role.libelle}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="rounded border border-amber-500 bg-white px-2.5 py-1 text-xs font-semibold text-amber-950 hover:bg-amber-50 active:bg-amber-200 cursor-pointer shrink-0"
        >
          {messageReset ? 'Réinitialisé' : 'Réinitialiser la démo'}
        </button>
        <Suspense fallback={null}>
          <RaccourciCoursier />
          <VoirCode />
        </Suspense>
      </div>
    </div>
  );
}
