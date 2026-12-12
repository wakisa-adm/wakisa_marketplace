// Écran 33 · Refus à la livraison
'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { Bouton } from '@/components/Bouton';
import { Carte } from '@/components/Carte';
import { LignesCommande } from '@/components/LignesCommande';
import { EnTete } from '@/components/EnTete';
import { useEtatDemo } from '@/components/EtatDemoProvider';
import { DELAI_LITIGE_H } from '@/lib/reglages';

const MOTIFS = [
  'Produit abîmé',
  'Quantité incorrecte',
  'Ce n’est pas le bon produit',
  'Mauvaise qualité ou périmé',
  'Autre motif',
];

function Contenu() {
  const id = useSearchParams().get('id');
  const router = useRouter();
  const { etat, pret, refuserCommande } = useEtatDemo();
  const commande = etat.commandes.find((c) => c.id === id);
  const [motif, setMotif] = useState('');
  const [photo, setPhoto] = useState(false);

  if (!commande || commande.statut !== 'en_route') {
    return (
      <Carte className="space-y-2">
        <p className="text-sm">
          {!pret
            ? 'Chargement…'
            : commande
              ? 'Le refus n’est possible que quand le coursier est en route.'
              : 'Commande introuvable.'}
        </p>
        <Link
          href={commande ? `/suivi?id=${commande.id}` : '/catalogue'}
          className="text-sm font-semibold text-emerald-700 underline"
        >
          Retour
        </Link>
      </Carte>
    );
  }

  const pretARefuser = motif !== '' && photo;
  const cmd = commande;

  function refuser() {
    if (!pretARefuser) return;
    refuserCommande(cmd.id, motif);
    router.push(`/suivi?id=${cmd.id}`);
  }

  return (
    <div className="space-y-3">
      <Carte className="space-y-2">
        <LignesCommande commande={cmd} />
        <p className="text-sm font-semibold text-amber-900">
          Le refus porte sur toute la commande{cmd.lignes.length > 1 ? ' (tous les produits)' : ''}.
        </p>
      </Carte>
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold mb-1">Pourquoi refusez-vous ?</legend>
        {MOTIFS.map((m) => (
          <label
            key={m}
            className={`flex items-center gap-3 min-h-[48px] rounded-xl border px-4 cursor-pointer ${
              motif === m ? 'border-emerald-600 bg-emerald-50' : 'border-slate-300 bg-white'
            }`}
          >
            <input
              type="radio"
              name="motif"
              checked={motif === m}
              onChange={() => setMotif(m)}
              className="w-5 h-5 accent-emerald-700"
            />
            {m}
          </label>
        ))}
      </fieldset>

      <Carte className="space-y-2">
        <p className="text-sm font-semibold">Photo obligatoire</p>
        {photo ? (
          <p className="text-sm text-emerald-800">✓ Photo ajoutée (démo)</p>
        ) : (
          <Bouton variante="secondaire" onClick={() => setPhoto(true)}>
            Ajouter une photo (démo)
          </Bouton>
        )}
      </Carte>

      <p className="text-sm text-slate-700">
        Seule la course est facturée au vendeur, décision sous {DELAI_LITIGE_H} h.
      </p>

      <Bouton variante="danger" onClick={refuser} disabled={!pretARefuser}>
        Refuser la marchandise
      </Bouton>
      {!pretARefuser ? (
        <p className="text-xs text-slate-600">
          Choisissez un motif et ajoutez une photo pour continuer.
        </p>
      ) : null}
    </div>
  );
}

export default function Refus() {
  return (
    <div className="min-h-screen pb-8">
      <EnTete titre="Refus à la livraison" retourHref="/catalogue" retourLibelle="Catalogue" />
      <main className="max-w-lg mx-auto px-4 py-4 space-y-2">
        <p className="text-xs text-slate-500">Démo : la photo est simulée.</p>
        <Suspense fallback={<p className="text-sm">Chargement…</p>}>
          <Contenu />
        </Suspense>
      </main>
    </div>
  );
}
