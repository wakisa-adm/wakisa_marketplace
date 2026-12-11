// Paiement (écran 20) : page provisoire, à construire à l'étape 4
'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { Carte } from '@/components/Carte';
import { EnTete } from '@/components/EnTete';
import { useEtatDemo } from '@/components/EtatDemoProvider';
import { Prix } from '@/components/Prix';
import { LIBELLES_STATUT } from '@/lib/commande';

function Contenu() {
  const id = useSearchParams().get('id');
  const { etat, pret } = useEtatDemo();
  const commande = etat.commandes.find((c) => c.id === id);

  if (!commande) {
    return (
      <Carte>
        <p className="text-sm">{pret ? 'Commande introuvable.' : 'Chargement…'}</p>
        <Link href="/catalogue" className="text-sm font-semibold text-emerald-700 underline">
          Retour au catalogue
        </Link>
      </Carte>
    );
  }

  return (
    <div className="space-y-3">
      <Carte className="space-y-1">
        <p className="font-bold">{commande.produitNom}</p>
        <p className="text-sm">
          {commande.quantite} {commande.unite}
          {commande.quantite > 1 ? 's' : ''} · livraison à {commande.commune}
        </p>
        <p className="text-sm">
          Statut : <strong>{LIBELLES_STATUT[commande.statut]}</strong>
        </p>
        <Prix montant={commande.total} />
      </Carte>
      <Carte className="bg-amber-50 border-amber-200">
        <p className="text-sm text-amber-900">
          Démo : l’écran de paiement arrive à l’étape 4.
        </p>
      </Carte>
    </div>
  );
}

export default function Paiement() {
  return (
    <div className="min-h-screen pb-8">
      <EnTete titre="Paiement" retourHref="/catalogue" retourLibelle="Catalogue" />
      <main className="max-w-lg mx-auto px-4 py-4">
        <Suspense fallback={<p className="text-sm">Chargement…</p>}>
          <Contenu />
        </Suspense>
      </main>
    </div>
  );
}
