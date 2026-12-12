// Écran 2 · Fiche produit
'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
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
  quantiteAvecUnite,
  messagePalier,
  palierPourQuantite,
} from '@/lib/catalogue';
import { formatPoids, formatPrix } from '@/lib/format';
import {
  estEnConflit,
  mettreDansPanier,
  quantiteDansPanier,
  resumerPanier,
} from '@/lib/panier';
import type { CommuneConakry } from '@/lib/types';

function FicheProduit() {
  const id = useSearchParams().get('id');
  const { etat, pret, definirCommune, mettreAuPanier, viderPanier } = useEtatDemo();
  const produit = etat.produits.find((p) => p.id === id);
  const [saisie, setSaisie] = useState<number | null>(null);
  const [ajoute, setAjoute] = useState<'ajoute' | 'mis_a_jour' | null>(null);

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
  // Déjà dans le panier : le champ reprend cette quantité, qui sera REMPLACÉE (jamais additionnée).
  const dejaDansPanier = quantiteDansPanier(etat.panier, produit.id);
  const conflit = estEnConflit(etat.panier, produit);
  const vendeurPanier = etat.grossistes.find((v) => v.id === etat.panier?.vendeurId);
  const quantite = saisie ?? dejaDansPanier ?? produit.quantiteMin;
  const valide = Number.isInteger(quantite) && quantite >= produit.quantiteMin;
  const palier = palierPourQuantite(produit, quantite);
  const sousTotal = palier.prixUnitaire * quantite;
  // Livraison sur le poids total du panier, tel qu'il serait avec cette quantité.
  const panierApres = conflit ? null : mettreDansPanier(etat.panier, produit, quantite);
  const autresLignes = (panierApres?.lignes.length ?? 1) > 1;
  const resume = resumerPanier(
    valide && panierApres ? panierApres : { vendeurId: produit.vendeurId, lignes: [{ produitId: produit.id, quantite }] },
    etat.produits,
    etat.tarifsLivraison,
    etat.communeLivraison
  );
  const poids = resume.poidsKg;
  const livraison = resume.livraison;
  const peutAjouter = valide && livraison !== null && !conflit;
  const nbLignesPanier = etat.panier?.lignes.length ?? 0;

  function ajouter() {
    if (!produit || !peutAjouter) return;
    if (mettreAuPanier(produit, quantite)) {
      setAjoute(dejaDansPanier !== null ? 'mis_a_jour' : 'ajoute');
    }
  }

  function changerQuantite(q: number) {
    setSaisie(q);
    setAjoute(null);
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
        {dejaDansPanier !== null ? (
          <p className="text-sm font-semibold text-amber-900 bg-amber-50 rounded px-2 py-1">
            Déjà {quantiteAvecUnite(dejaDansPanier, produit.unite)} dans votre panier
          </p>
        ) : null}
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Moins"
            onClick={() => changerQuantite(Math.max(produit.quantiteMin, quantite - 1))}
            className="w-12 shrink-0 min-h-[48px] rounded-lg border border-slate-300 bg-white text-xl font-bold cursor-pointer"
          >
            −
          </button>
          <input
            id="quantite"
            type="number"
            inputMode="numeric"
            min={produit.quantiteMin}
            value={Number.isNaN(quantite) ? '' : quantite}
            onChange={(e) => changerQuantite(e.target.value === '' ? NaN : Number(e.target.value))}
            className="flex-1 min-w-0 min-h-[48px] rounded-lg border border-slate-300 bg-white text-center text-lg font-semibold"
          />
          <button
            type="button"
            aria-label="Plus"
            onClick={() => changerQuantite((Number.isNaN(quantite) ? 0 : quantite) + 1)}
            className="w-12 shrink-0 min-h-[48px] rounded-lg border border-slate-300 bg-white text-xl font-bold cursor-pointer"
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
              <dt>Ce produit</dt>
              <dd>
                <Prix montant={sousTotal} monnaie={produit.monnaie} className="font-semibold" />
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>
                Livraison{autresLignes ? ' du panier' : ''} ({LIBELLES_VEHICULE[livraison.vehicule]}, {formatPoids(poids)})
              </dt>
              <dd>
                <Prix montant={livraison.montant} monnaie={produit.monnaie} className="font-semibold" />
              </dd>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-1 text-base">
              <dt className="font-bold">{autresLignes ? 'Total du panier' : 'Total'}</dt>
              <dd>
                <Prix montant={resume.sousTotal + livraison.montant} monnaie={produit.monnaie} className="font-bold text-emerald-800" />
              </dd>
            </div>
          </dl>
        ) : null}
        {valide && !livraison ? (
          <p role="status" className="text-sm font-semibold text-amber-800">
            {MESSAGE_LIVRAISON_A_CONVENIR} ({formatPoids(poids)}).{' '}
            {autresLignes
              ? 'Réduisez le panier, ou demandez un devis pour ce produit.'
              : 'Demandez un devis.'}
          </p>
        ) : null}
      </Carte>

      {conflit ? (
        <Carte className="bg-amber-50 border-amber-300 space-y-2">
          <p role="alert" className="text-sm font-semibold text-amber-900">
            Votre panier contient des produits de {vendeurPanier?.nom}. Terminez cette
            commande ou videz le panier.
          </p>
          <LienBouton href="/panier">Voir le panier</LienBouton>
          <Bouton variante="secondaire" onClick={viderPanier}>
            Vider le panier
          </Bouton>
        </Carte>
      ) : null}

      {ajoute ? (
        <Carte className="bg-emerald-50 border-emerald-300 space-y-2">
          <p role="status" className="text-sm font-semibold text-emerald-900">
            ✓ {ajoute === 'ajoute' ? 'Ajouté au panier' : 'Panier mis à jour'} :{' '}
            {quantiteAvecUnite(quantite, produit.unite)}
          </p>
          <LienBouton href="/panier">Voir le panier ({nbLignesPanier})</LienBouton>
          <LienBouton href="/catalogue" variante="secondaire">
            Continuer mes achats
          </LienBouton>
        </Carte>
      ) : null}

      <div className="space-y-2 pt-1">
        <LienBouton
          href={`/devis?produit=${produit.id}${valide ? `&quantite=${quantite}` : ''}`}
          variante="secondaire"
        >
          Demander un devis
        </LienBouton>
        {!conflit && !ajoute ? (
          <Bouton onClick={ajouter} disabled={!peutAjouter}>
            {dejaDansPanier !== null ? 'Mettre à jour le panier' : 'Ajouter au panier'}
          </Bouton>
        ) : null}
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
