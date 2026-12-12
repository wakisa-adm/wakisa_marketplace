// Écran 1 · Catalogue gros
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { BadgeVerifie } from '@/components/BadgeVerifie';
import { Carte } from '@/components/Carte';
import { EnTete } from '@/components/EnTete';
import { useEtatDemo } from '@/components/EtatDemoProvider';
import { Prix } from '@/components/Prix';
import { VignetteProduit } from '@/components/VignetteProduit';
import { useMaintenant } from '@/components/useMaintenant';
import {
  CATEGORIES,
  COMMUNES,
  filtrerProduits,
  prixLePlusBas,
  quantiteAvecUnite,
} from '@/lib/catalogue';
import { demandeAvecOffres } from '@/lib/devis';
import { LIBELLES_STATUT, titreCommande } from '@/lib/commande';
import type { CategorieProduit, CommuneConakry } from '@/lib/types';

export default function Catalogue() {
  const { etat, definirCommune } = useEtatDemo();
  const [recherche, setRecherche] = useState('');
  const [categorie, setCategorie] = useState<CategorieProduit | 'tous'>('tous');

  const produits = filtrerProduits(etat.produits, recherche, categorie);
  const mesCommandes = etat.commandes
    .filter((c) => c.boutiquierId === etat.boutiquiers[0]?.id)
    .sort((a, b) => b.creeLe.localeCompare(a.creeLe));
  const derniere = mesCommandes[0];
  const panier = etat.panier;
  const vendeurPanier = etat.grossistes.find((v) => v.id === panier?.vendeurId);
  const vendeurs = new Map(etat.grossistes.map((v) => [v.id, v]));
  // Rafraîchi chaque seconde : les offres simulées arrivent quelques secondes après la demande.
  const maintenant = useMaintenant(1000);
  const aChoisir = demandeAvecOffres(
    etat.demandesDevis,
    etat.offresDevis,
    etat.boutiquiers[0]?.id,
    maintenant
  );

  return (
    <div className="min-h-screen pb-8">
      <EnTete titre="Catalogue gros" retourHref="/" />
      <main className="max-w-lg mx-auto px-4 py-4 space-y-3">
        {aChoisir ? (
          <Link href={`/devis?demande=${aChoisir.demande.id}`} className="block">
            <Carte className="flex items-center justify-between gap-2 border-amber-300 bg-amber-50">
              <span className="min-w-0">
                <span className="block font-semibold">
                  {aChoisir.nombre} offre{aChoisir.nombre > 1 ? 's' : ''} reçue
                  {aChoisir.nombre > 1 ? 's' : ''} sur votre demande de devis
                </span>
                <span className="block text-xs text-slate-600 truncate">
                  {aChoisir.demande.produitNom} ·{' '}
                  {quantiteAvecUnite(aChoisir.demande.quantite, aChoisir.demande.unite)}
                </span>
              </span>
              <span className="shrink-0 text-sm font-semibold text-emerald-700">
                Voir →
              </span>
            </Carte>
          </Link>
        ) : null}
        {panier ? (
          <Link href="/panier" className="block">
            <Carte className="flex items-center justify-between gap-2 border-emerald-300 bg-emerald-50">
              <span className="min-w-0">
                <span className="block font-semibold">
                  Mon panier · {panier.lignes.length} produit
                  {panier.lignes.length > 1 ? 's' : ''}
                </span>
                <span className="block text-xs text-slate-600 truncate">
                  {vendeurPanier?.nom}
                </span>
              </span>
              <span className="shrink-0 text-sm font-semibold text-emerald-700">
                Voir →
              </span>
            </Carte>
          </Link>
        ) : null}
        {derniere ? (
          <Link href="/commandes" className="block">
            <Carte className="flex items-center justify-between gap-2">
              <span className="min-w-0">
                <span className="block font-semibold">
                  Mes commandes ({mesCommandes.length})
                </span>
                <span className="block text-xs text-slate-600 truncate">
                  Dernière : {titreCommande(derniere)} · {LIBELLES_STATUT[derniere.statut]}
                </span>
              </span>
              <span className="shrink-0 text-sm font-semibold text-emerald-700">
                Voir →
              </span>
            </Carte>
          </Link>
        ) : null}
        <input
          type="search"
          aria-label="Rechercher un produit"
          placeholder="Rechercher (ex. riz)"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          className="w-full min-h-[48px] rounded-lg border border-slate-300 bg-white px-3 text-base"
        />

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

        <div
          role="group"
          aria-label="Catégories"
          className="flex gap-2 overflow-x-auto pb-1"
        >
          {[{ id: 'tous' as const, libelle: 'Tous' }, ...CATEGORIES].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategorie(c.id)}
              aria-pressed={categorie === c.id}
              className={`shrink-0 min-h-[40px] rounded-full border px-4 text-sm font-semibold cursor-pointer ${
                categorie === c.id
                  ? 'bg-emerald-700 border-emerald-700 text-white'
                  : 'bg-white border-slate-300 text-slate-800'
              }`}
            >
              {c.libelle}
            </button>
          ))}
        </div>

        <Link href="/devis" className="block">
          <Carte className="bg-emerald-50 border-emerald-200">
            <p className="font-semibold text-emerald-900">Demander un devis</p>
            <p className="text-sm text-emerald-800">
              Grosse quantité ? Les grossistes vous font une offre.
            </p>
          </Carte>
        </Link>

        {produits.length === 0 ? (
          <p className="text-sm text-slate-600 py-4">
            Aucun produit trouvé. Essayez un autre mot.
          </p>
        ) : null}

        <ul className="space-y-2">
          {produits.map((produit) => {
            const vendeur = vendeurs.get(produit.vendeurId);
            return (
              <li key={produit.id}>
                <Link href={`/produit?id=${produit.id}`} className="block">
                  <Carte className="flex gap-3 active:bg-slate-50">
                    <VignetteProduit produit={produit} />
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="font-bold text-slate-900 leading-snug">
                        {produit.nom}
                      </p>
                      <Prix
                        montant={prixLePlusBas(produit)}
                        monnaie={produit.monnaie}
                        prefixe="dès "
                        className="text-base font-bold text-emerald-800"
                      />
                      <p className="text-xs text-slate-600">
                        Minimum : {produit.quantiteMin} {produit.unite}
                        {produit.quantiteMin > 1 ? 's' : ''}
                      </p>
                      {vendeur?.verifie ? <BadgeVerifie /> : null}
                    </div>
                  </Carte>
                </Link>
              </li>
            );
          })}
        </ul>
      </main>
    </div>
  );
}
