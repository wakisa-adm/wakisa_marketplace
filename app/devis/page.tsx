// Écran 3 · Demande de devis
'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';
import { BadgeVerifie } from '@/components/BadgeVerifie';
import { Bouton, LienBouton } from '@/components/Bouton';
import { Carte } from '@/components/Carte';
import { EnTete } from '@/components/EnTete';
import { useEtatDemo } from '@/components/EtatDemoProvider';
import { Prix } from '@/components/Prix';
import { useMaintenant } from '@/components/useMaintenant';
import {
  COMMUNES,
  MESSAGE_LIVRAISON_A_CONVENIR,
  coutLivraison,
  quantiteAvecUnite,
} from '@/lib/catalogue';
import { estExpiree, formatDate } from '@/lib/devis';
import { formatPrix } from '@/lib/format';
import type { CommuneConakry, DemandeDevis } from '@/lib/types';

const CHAMP =
  'mt-1 w-full min-h-[48px] rounded-lg border border-slate-300 bg-white px-3 text-base font-normal';

function dateDansJours(jours: number): string {
  const d = new Date();
  d.setDate(d.getDate() + jours);
  const mois = String(d.getMonth() + 1).padStart(2, '0');
  return `${d.getFullYear()}-${mois}-${String(d.getDate()).padStart(2, '0')}`;
}

function Formulaire() {
  const params = useSearchParams();
  const router = useRouter();
  const { etat, pret, publierDemande } = useEtatDemo();
  const [produitId, setProduitId] = useState<string | null>(null);
  const [saisieQuantite, setSaisieQuantite] = useState<string | null>(null);
  const [saisieCommune, setSaisieCommune] = useState<CommuneConakry | null>(null);
  const [saisieDate, setSaisieDate] = useState<string | null>(null);

  if (!pret) return <p className="text-sm">Chargement…</p>;

  const produit =
    etat.produits.find((p) => p.id === (produitId ?? params.get('produit'))) ??
    etat.produits[0];
  const texteQuantite =
    saisieQuantite ?? params.get('quantite') ?? String(produit.quantiteMin);
  const quantite = Number(texteQuantite);
  const commune = saisieCommune ?? etat.communeLivraison;
  const date = saisieDate ?? dateDansJours(3);
  const quantiteValide = Number.isInteger(quantite) && quantite >= produit.quantiteMin;
  const valide = quantiteValide && date >= dateDansJours(0);
  const demandes = [...etat.demandesDevis].reverse().slice(0, 3);

  function envoyer(e: FormEvent) {
    e.preventDefault();
    if (!valide) return;
    const id = publierDemande(produit, quantite, commune, date);
    router.push(`/devis?demande=${id}`);
  }

  return (
    <div className="space-y-3">
      {demandes.length > 0 ? (
        <Carte className="space-y-1">
          <h2 className="text-sm font-semibold">Mes demandes</h2>
          <ul className="divide-y divide-slate-200">
            {demandes.map((d) => (
              <li key={d.id}>
                <Link
                  href={`/devis?demande=${d.id}`}
                  className="flex min-h-[48px] items-center justify-between gap-2 text-sm"
                >
                  <span>
                    {quantiteAvecUnite(d.quantite, d.unite)} · {d.produitNom}
                  </span>
                  <span className="shrink-0 font-semibold text-emerald-700">Voir</span>
                </Link>
              </li>
            ))}
          </ul>
        </Carte>
      ) : null}

      <form onSubmit={envoyer} className="space-y-3">
        <label className="block text-sm font-semibold">
          Produit
          <select
            value={produit.id}
            onChange={(e) => {
              setProduitId(e.target.value);
              setSaisieQuantite(null);
            }}
            className={CHAMP}
          >
            {etat.produits.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nom}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-semibold">
          Quantité ({produit.unite}s)
          <input
            type="number"
            inputMode="numeric"
            min={produit.quantiteMin}
            value={texteQuantite}
            onChange={(e) => setSaisieQuantite(e.target.value)}
            className={CHAMP}
          />
        </label>
        {!quantiteValide ? (
          <p role="alert" className="text-sm text-red-700">
            La quantité minimum est {quantiteAvecUnite(produit.quantiteMin, produit.unite)}.
          </p>
        ) : null}
        <label className="block text-sm font-semibold">
          Quartier de livraison
          <select
            value={commune}
            onChange={(e) => setSaisieCommune(e.target.value as CommuneConakry)}
            className={CHAMP}
          >
            {COMMUNES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-semibold">
          Date souhaitée
          <input
            type="date"
            min={dateDansJours(0)}
            value={date}
            onChange={(e) => setSaisieDate(e.target.value)}
            className={CHAMP}
          />
        </label>
        <Bouton type="submit" disabled={!valide}>
          Envoyer ma demande
        </Bouton>
      </form>
    </div>
  );
}

function Offres({ demande }: { demande: DemandeDevis }) {
  const router = useRouter();
  const { etat, choisirOffre } = useEtatDemo();
  const maintenant = useMaintenant(500);

  const toutes = etat.offresDevis.filter((o) => o.demandeId === demande.id);
  const offres = toutes
    .filter((o) => Date.parse(o.visibleLe) <= maintenant)
    .sort((a, b) => a.prixTotal - b.prixTotal);
  const enAttente = toutes.length > offres.length;
  const produit = etat.produits.find((p) => p.id === demande.produitId);
  const livraison = produit
    ? coutLivraison(
        etat.tarifsLivraison,
        demande.commune,
        demande.quantite * produit.poidsUnitaireKg
      )
    : null;
  const commande = etat.commandes.find((c) => c.id === demande.commandeId);
  const expiree = maintenant > 0 && estExpiree(demande, maintenant);

  function choisir(offreId: string) {
    const id = choisirOffre(offreId);
    if (id) router.push(`/paiement?id=${id}`);
  }

  return (
    <div className="space-y-3">
      <Carte className="text-sm space-y-1">
        <p className="font-bold text-base">{demande.produitNom}</p>
        <p>
          {quantiteAvecUnite(demande.quantite, demande.unite)} · {demande.commune} ·
          pour le {formatDate(demande.dateSouhaitee)}
        </p>
        <p className="text-slate-600">
          {livraison
            ? `Livraison : + ${formatPrix(livraison.montant)}`
            : MESSAGE_LIVRAISON_A_CONVENIR}
        </p>
      </Carte>

      {commande ? (
        <>
          <p className="text-sm font-semibold text-emerald-800">
            Offre choisie : {etat.grossistes.find((v) => v.id === commande.vendeurId)?.nom}
          </p>
          <LienBouton
            href={`/${commande.statut === 'creee' ? 'paiement' : 'suivi'}?id=${commande.id}`}
          >
            Voir ma commande
          </LienBouton>
        </>
      ) : (
        <>
          <h2 className="text-base font-bold">Offres reçues ({offres.length})</h2>
          {enAttente && !expiree ? (
            <p role="status" className="text-sm text-slate-600">
              En attente des réponses des grossistes…
            </p>
          ) : null}
          {expiree ? (
            <p role="status" className="text-sm font-semibold text-amber-800">
              Demande expirée.
            </p>
          ) : null}
          <ul className="space-y-2">
            {offres.map((offre, rang) => (
              <li key={offre.id}>
                <Carte className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <p className="font-bold">{offre.vendeurNom}</p>
                    {etat.grossistes.find((v) => v.id === offre.vendeurId)?.verifie ? (
                      <BadgeVerifie />
                    ) : null}
                  </div>
                  <Prix montant={offre.prixTotal} className="text-xl font-bold text-emerald-800" />
                  <p className="text-sm text-slate-700">
                    Prête en {offre.delaiPreparationH} h
                  </p>
                  {!expiree ? (
                    <Bouton
                      variante={rang === 0 ? 'primaire' : 'secondaire'}
                      onClick={() => choisir(offre.id)}
                    >
                      Choisir cette offre
                    </Bouton>
                  ) : null}
                </Carte>
              </li>
            ))}
          </ul>
        </>
      )}
      <LienBouton href="/devis" variante="secondaire">
        Nouvelle demande
      </LienBouton>
    </div>
  );
}

function Contenu() {
  const id = useSearchParams().get('demande');
  const { etat, pret } = useEtatDemo();
  if (!id) return <Formulaire />;
  const demande = etat.demandesDevis.find((d) => d.id === id);
  if (!demande) {
    return (
      <Carte className="space-y-2">
        <p className="text-sm">{pret ? 'Demande introuvable.' : 'Chargement…'}</p>
        <Link href="/devis" className="text-sm font-semibold text-emerald-700 underline">
          Faire une demande
        </Link>
      </Carte>
    );
  }
  return <Offres demande={demande} />;
}

export default function Devis() {
  return (
    <div className="min-h-screen pb-8">
      <EnTete titre="Demande de devis" retourHref="/catalogue" retourLibelle="Catalogue" />
      <main className="max-w-lg mx-auto px-4 py-4 space-y-2">
        <p className="text-xs text-slate-500">
          Démo : les réponses des grossistes sont simulées.
        </p>
        <Suspense fallback={<p className="text-sm">Chargement…</p>}>
          <Contenu />
        </Suspense>
      </main>
    </div>
  );
}
