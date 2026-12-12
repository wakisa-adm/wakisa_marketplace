// Écran 10 · Répondre au devis
'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';
import { Bouton, LienBouton } from '@/components/Bouton';
import { Carte } from '@/components/Carte';
import { EnTete } from '@/components/EnTete';
import { useEtatDemo } from '@/components/EtatDemoProvider';
import { useMaintenant } from '@/components/useMaintenant';
import { MESSAGE_LIVRAISON_A_CONVENIR, livraisonAConvenir, quantiteAvecUnite } from '@/lib/catalogue';
import { calculerCommission, formatDate, formatTempsRestant, peutRepondre } from '@/lib/devis';
import { formatPrix } from '@/lib/format';
import {
  COMMISSION_GROS,
  DELAIS_PREPARATION_H,
  MONNAIE,
  NOM_PLATEFORME,
} from '@/lib/reglages';

const TAUX = String(Math.round(COMMISSION_GROS * 1000) / 10).replace('.', ',');

function Contenu() {
  const id = useSearchParams().get('id');
  const router = useRouter();
  const { etat, pret, repondreDevis } = useEtatDemo();
  const maintenant = useMaintenant(30_000);
  const [chiffres, setChiffres] = useState('');
  const [delai, setDelai] = useState(DELAIS_PREPARATION_H[1]);
  const demande = etat.demandesDevis.find((d) => d.id === id);

  if (!pret) return <p className="text-sm">Chargement…</p>;
  if (!demande || !peutRepondre(demande, etat.offresDevis)) {
    return (
      <div className="space-y-3">
        <Carte>
          <p className="text-sm">
            Cette demande n’attend plus de réponse de votre part.
          </p>
        </Carte>
        <LienBouton href="/grossiste">Retour à mon espace</LienBouton>
      </div>
    );
  }

  const prix = Number(chiffres);
  const commission = calculerCommission(prix);
  const produit = etat.produits.find((p) => p.id === demande.produitId);
  const aConvenir =
    produit !== undefined &&
    livraisonAConvenir(demande.quantite * produit.poidsUnitaireKg);

  function envoyer(e: FormEvent) {
    e.preventDefault();
    if (!demande || prix <= 0) return;
    repondreDevis(demande.id, prix, delai);
    router.push('/grossiste');
  }

  return (
    <form onSubmit={envoyer} className="space-y-3">
      <Carte className="text-sm space-y-1">
        <p className="font-bold text-base">{demande.produitNom}</p>
        <p>
          {quantiteAvecUnite(demande.quantite, demande.unite)} · {demande.commune} ·
          pour le {formatDate(demande.dateSouhaitee)}
        </p>
        {aConvenir ? <p className="font-semibold">{MESSAGE_LIVRAISON_A_CONVENIR}.</p> : null}
        {maintenant > 0 ? (
          <p className="font-semibold text-amber-800">
            Il reste {formatTempsRestant(demande.expireLe, maintenant)}
          </p>
        ) : null}
      </Carte>

      <label className="block text-sm font-semibold">
        Prix total de la marchandise ({MONNAIE})
        <input
          inputMode="numeric"
          autoComplete="off"
          value={chiffres.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}
          onChange={(e) => setChiffres(e.target.value.replace(/\D/g, '').slice(0, 12))}
          className="mt-1 w-full min-h-[48px] rounded-lg border border-slate-300 bg-white px-3 text-lg font-semibold"
        />
        <span className="block mt-1 text-xs font-normal text-slate-600">
          Sans la livraison.
        </span>
      </label>

      <fieldset>
        <legend className="text-sm font-semibold mb-1">Commande prête en</legend>
        <div className="grid grid-cols-4 gap-2">
          {DELAIS_PREPARATION_H.map((h) => (
            <button
              key={h}
              type="button"
              aria-pressed={delai === h}
              onClick={() => setDelai(h)}
              className={`min-h-[48px] rounded-lg border text-sm font-semibold cursor-pointer ${
                delai === h
                  ? 'bg-emerald-700 border-emerald-700 text-white'
                  : 'bg-white border-slate-300'
              }`}
            >
              {h} h
            </button>
          ))}
        </div>
      </fieldset>

      <Carte>
        <dl className="text-sm space-y-1">
          <div className="flex justify-between gap-2">
            <dt>
              Commission {NOM_PLATEFORME} ({TAUX} %)
            </dt>
            <dd className="font-semibold whitespace-nowrap">{formatPrix(commission)}</dd>
          </div>
          <div className="flex justify-between gap-2 border-t border-slate-200 pt-1 text-base">
            <dt className="font-bold">Vous recevez</dt>
            <dd className="font-bold text-emerald-800 whitespace-nowrap">
              {formatPrix(prix - commission)}
            </dd>
          </div>
        </dl>
      </Carte>

      <Bouton type="submit" disabled={prix <= 0}>
        Envoyer l’offre
      </Bouton>
    </form>
  );
}

export default function RepondreDevis() {
  return (
    <div className="min-h-screen pb-8">
      <EnTete titre="Répondre au devis" retourHref="/grossiste" />
      <main className="max-w-lg mx-auto px-4 py-4 space-y-2">
        <p className="text-xs text-slate-500">Démo : aucun message n’est vraiment envoyé.</p>
        <Suspense fallback={<p className="text-sm">Chargement…</p>}>
          <Contenu />
        </Suspense>
      </main>
    </div>
  );
}
