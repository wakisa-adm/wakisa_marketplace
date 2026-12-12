// Panier · un seul grossiste, une commande, une livraison sur le poids total
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BadgeVerifie } from '@/components/BadgeVerifie';
import { Bouton, LienBouton } from '@/components/Bouton';
import { Carte } from '@/components/Carte';
import { EnTete } from '@/components/EnTete';
import { useEtatDemo } from '@/components/EtatDemoProvider';
import { Prix } from '@/components/Prix';
import {
  COMMUNES,
  LIBELLES_VEHICULE,
  MESSAGE_LIVRAISON_A_CONVENIR,
  quantiteAvecUnite,
} from '@/lib/catalogue';
import { formatPoids, formatPrix } from '@/lib/format';
import { SEUIL_LIVRAISON_A_CONVENIR_KG } from '@/lib/reglages';
import { resumerPanier } from '@/lib/panier';
import type { CommuneConakry } from '@/lib/types';

function Contenu() {
  const router = useRouter();
  const { etat, pret, definirCommune, retirerDuPanier, viderPanier, commanderPanier } =
    useEtatDemo();
  if (!pret) return <p className="text-sm">Chargement…</p>;

  const resume = resumerPanier(
    etat.panier,
    etat.produits,
    etat.tarifsLivraison,
    etat.communeLivraison
  );
  if (resume.lignes.length === 0) {
    return (
      <div className="space-y-3">
        <Carte>
          <p className="text-sm">Votre panier est vide.</p>
        </Carte>
        <LienBouton href="/catalogue">Voir le catalogue</LienBouton>
      </div>
    );
  }

  const vendeur = etat.grossistes.find((v) => v.id === etat.panier?.vendeurId);
  const sousMinimum = resume.lignes.filter((l) => l.quantite < l.produit.quantiteMin);
  const peutCommander = resume.livraison !== null && sousMinimum.length === 0;

  function commander() {
    const id = commanderPanier();
    if (id) router.push(`/paiement?id=${id}`);
  }

  return (
    <div className="space-y-3">
      <div>
        <p className="text-xs text-slate-600">Vendeur</p>
        <p className="font-bold">{vendeur?.nom}</p>
        {vendeur?.verifie ? <BadgeVerifie /> : null}
      </div>

      <ul className="space-y-2">
        {resume.lignes.map((l) => (
          <li key={l.produit.id}>
            <Carte className="space-y-1 text-sm">
              <div className="flex justify-between gap-2">
                <Link
                  href={`/produit?id=${l.produit.id}`}
                  className="font-bold text-emerald-800 underline min-w-0"
                >
                  {l.produit.nom}
                </Link>
                <Prix montant={l.sousTotal} className="shrink-0 font-semibold" />
              </div>
              <p>
                {quantiteAvecUnite(l.quantite, l.produit.unite)} ×{' '}
                {formatPrix(l.palier.prixUnitaire, l.produit.monnaie)} ({l.palier.libelle})
              </p>
              {l.quantite < l.produit.quantiteMin ? (
                <p role="alert" className="text-red-700">
                  Minimum {quantiteAvecUnite(l.produit.quantiteMin, l.produit.unite)}.
                </p>
              ) : null}
              <div className="flex justify-between">
                <Link
                  href={`/produit?id=${l.produit.id}`}
                  className="inline-flex items-center min-h-[48px] font-semibold text-emerald-700 underline"
                >
                  Changer la quantité
                </Link>
                <button
                  type="button"
                  onClick={() => retirerDuPanier(l.produit.id)}
                  className="min-h-[48px] px-2 font-semibold text-red-700 underline cursor-pointer"
                >
                  Retirer
                </button>
              </div>
            </Carte>
          </li>
        ))}
      </ul>

      <Carte className="space-y-2 text-sm">
        <label className="block font-semibold">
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
        <dl className="space-y-1">
          <div className="flex justify-between">
            <dt>Marchandises</dt>
            <dd>
              <Prix montant={resume.sousTotal} className="font-semibold" />
            </dd>
          </div>
          {resume.livraison ? (
            <>
              <div className="flex justify-between gap-2">
                <dt>
                  Livraison ({LIBELLES_VEHICULE[resume.livraison.vehicule]},{' '}
                  {formatPoids(resume.poidsKg)})
                </dt>
                <dd>
                  <Prix montant={resume.livraison.montant} className="font-semibold" />
                </dd>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-1 text-base">
                <dt className="font-bold">Total</dt>
                <dd>
                  <Prix
                    montant={resume.sousTotal + resume.livraison.montant}
                    className="font-bold text-emerald-800"
                  />
                </dd>
              </div>
            </>
          ) : null}
        </dl>
        {!resume.livraison ? (
          <p role="alert" className="font-semibold text-amber-800">
            {MESSAGE_LIVRAISON_A_CONVENIR} (plus de {formatPoids(SEUIL_LIVRAISON_A_CONVENIR_KG)} :{' '}
            {formatPoids(resume.poidsKg)}).
            Retirez des produits, ou demandez un devis par produit.
          </p>
        ) : null}
      </Carte>

      <Bouton onClick={commander} disabled={!peutCommander}>
        Commander
      </Bouton>
      <Bouton variante="secondaire" onClick={viderPanier}>
        Vider le panier
      </Bouton>
    </div>
  );
}

export default function PagePanier() {
  return (
    <div className="min-h-screen pb-8">
      <EnTete titre="Mon panier" retourHref="/catalogue" retourLibelle="Catalogue" />
      <main className="max-w-lg mx-auto px-4 py-4">
        <Contenu />
      </main>
    </div>
  );
}
