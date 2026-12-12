// Écran 2 · Fiche produit
'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { BadgeVerifie } from '@/components/BadgeVerifie';
import { Bouton, LienBouton } from '@/components/Bouton';
import { Carte } from '@/components/Carte';
import { EnTete } from '@/components/EnTete';
import { useEtatDemo } from '@/components/EtatDemoProvider';
import { Prix } from '@/components/Prix';
import { VignetteProduit } from '@/components/VignetteProduit';
import {
  COMMUNES,
  LIBELLES_VEHICULE,
  MESSAGE_LIVRAISON_A_CONVENIR,
  coutLivraison,
  messagePalier,
  palierPourQuantite,
} from '@/lib/catalogue';
import { formatPrix } from '@/lib/format';
import type { CommuneConakry } from '@/lib/types';

function FicheProduit() {
  const id = useSearchParams().get('id');
  const router = useRouter();
  const { etat, pret, definirCommune, creerCommande } = useEtatDemo();
  const produit = etat.produits.find((p) => p.id === id);
  const [saisie, setSaisie] = useState<number | null>(null);

  if (!produit) {
    return (
      <Carte>
        <p className="text-sm text-slate-700">
          {pret ? 'Produit introuvable.' : 'Chargement…'}
        </p>
        <Link
          href="/catalogue"
          className="inline-block mt-2 text-sm font-semibold text-emerald-700 underline"
        >
          Retour au catalogue
        </Link>
      </Carte>
    );
  }

  const vendeur = etat.grossistes.find((v) => v.id === produit.vendeurId);
  const quantite = saisie ?? produit.quantiteMin;
  const valide = Number.isInteger(quantite) && quantite >= produit.quantiteMin;
  const palier = palierPourQuantite(produit, quantite);
  const poids = quantite * produit.poidsUnitaireKg;
  const livraison = coutLivraison(etat.tarifsLivraison, etat.communeLivraison, poids);
  const sousTotal = palier.prixUnitaire * quantite;
  const peutCommander = valide && livraison !== null;

  function commander() {
    if (!produit || !valide || !livraison) return;
    const idCommande = creerCommande(
      produit,
      quantite,
      palier.prixUnitaire,
      livraison.montant
    );
    router.push(`/paiement?id=${idCommande}`);
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-3 items-center">
        <VignetteProduit produit={produit} className="w-20 h-20" />
        <div className="space-y-1">
          <h2 className="text-lg font-bold leading-snug">{produit.nom}</h2>
          <p className="text-xs text-slate-600">{vendeur?.nom}</p>
          {vendeur?.verifie ? <BadgeVerifie /> : null}
        </div>
      </div>
      {produit.description ? (
        <p className="text-sm text-slate-700">{produit.description}</p>
      ) : null}

      <Carte>
        <p className="text-sm font-semibold mb-2">Prix par palier</p>
        <ul className="space-y-1">
          {produit.paliers.map((p) => (
            <li
              key={p.libelle}
              className={`flex justify-between rounded px-2 py-1.5 text-sm ${
                p === palier ? 'bg-emerald-100 font-bold' : ''
              }`}
            >
              <span>{p.libelle}</span>
              <span>{formatPrix(p.prixUnitaire, produit.monnaie)}</span>
            </li>
          ))}
        </ul>
      </Carte>

      <Carte className="space-y-2">
        <label htmlFor="quantite" className="block text-sm font-semibold">
          Quantité ({produit.unite}s) · minimum {produit.quantiteMin}
        </label>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Moins"
            onClick={() => setSaisie(Math.max(produit.quantiteMin, quantite - 1))}
            className="w-12 min-h-[48px] rounded-lg border border-slate-300 bg-white text-xl font-bold cursor-pointer"
          >
            −
          </button>
          <input
            id="quantite"
            type="number"
            inputMode="numeric"
            min={produit.quantiteMin}
            value={Number.isNaN(quantite) ? '' : quantite}
            onChange={(e) => setSaisie(e.target.value === '' ? NaN : Number(e.target.value))}
            className="flex-1 min-h-[48px] rounded-lg border border-slate-300 bg-white text-center text-lg font-semibold"
          />
          <button
            type="button"
            aria-label="Plus"
            onClick={() => setSaisie((Number.isNaN(quantite) ? 0 : quantite) + 1)}
            className="w-12 min-h-[48px] rounded-lg border border-slate-300 bg-white text-xl font-bold cursor-pointer"
          >
            +
          </button>
        </div>
        {valide ? (
          <p className="text-sm font-semibold text-emerald-800">
            {messagePalier(produit, palier)}
          </p>
        ) : (
          <p role="alert" className="text-sm text-red-700">
            La quantité minimum est {produit.quantiteMin} {produit.unite}
            {produit.quantiteMin > 1 ? 's' : ''}.
          </p>
        )}
      </Carte>

      <Carte className="space-y-2">
        <label className="block text-sm font-semibold">
          Quartier de livraison
          <select
            value={etat.communeLivraison}
            onChange={(e) => definirCommune(e.target.value as CommuneConakry)}
            className="mt-1 w-full min-h-[48px] rounded-lg border border-slate-300 bg-white px-3 text-base font-normal"
          >
            {COMMUNES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        {valide && livraison ? (
          <dl className="text-sm space-y-1">
            <div className="flex justify-between">
              <dt>Produits</dt>
              <dd>
                <Prix montant={sousTotal} monnaie={produit.monnaie} className="font-semibold" />
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>
                Livraison ({LIBELLES_VEHICULE[livraison.vehicule]}, {poids} kg)
              </dt>
              <dd>
                <Prix montant={livraison.montant} monnaie={produit.monnaie} className="font-semibold" />
              </dd>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-1 text-base">
              <dt className="font-bold">Total</dt>
              <dd>
                <Prix montant={sousTotal + livraison.montant} monnaie={produit.monnaie} className="font-bold text-emerald-800" />
              </dd>
            </div>
          </dl>
        ) : null}
        {valide && !livraison ? (
          <p role="status" className="text-sm font-semibold text-amber-800">
            {MESSAGE_LIVRAISON_A_CONVENIR} ({poids} kg). Demandez un devis.
          </p>
        ) : null}
      </Carte>

      <div className="space-y-2 pt-1">
        <LienBouton
          href={`/devis?produit=${produit.id}${valide ? `&quantite=${quantite}` : ''}`}
          variante="secondaire"
        >
          Demander un devis
        </LienBouton>
        <Bouton onClick={commander} disabled={!peutCommander}>
          Commander
        </Bouton>
      </div>
    </div>
  );
}

export default function PageProduit() {
  return (
    <div className="min-h-screen pb-8">
      <EnTete titre="Fiche produit" retourHref="/catalogue" retourLibelle="Catalogue" />
      <main className="max-w-lg mx-auto px-4 py-4">
        <Suspense fallback={<p className="text-sm">Chargement…</p>}>
          <FicheProduit />
        </Suspense>
      </main>
    </div>
  );
}
