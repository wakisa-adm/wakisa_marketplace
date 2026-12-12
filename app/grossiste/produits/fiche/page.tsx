// Écran 13 · Gestion des produits (ajout ou modification)
'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';
import { Bouton, LienBouton } from '@/components/Bouton';
import { Carte } from '@/components/Carte';
import { EnTete } from '@/components/EnTete';
import { useEtatDemo } from '@/components/EtatDemoProvider';
import { CATEGORIES } from '@/lib/catalogue';
import { construirePaliers, verifierProduit, type SaisiePalier } from '@/lib/produits';
import {
  GROSSISTE_DEMO_ID,
  MONNAIE,
  NB_PALIERS_MAX,
  UNITES_PRODUIT,
} from '@/lib/reglages';
import type { CategorieProduit, Produit } from '@/lib/types';

const CHAMP =
  'mt-1 w-full min-h-[48px] rounded-lg border border-slate-300 bg-white px-3 text-base font-normal';

const chiffresSeuls = (v: string) => v.replace(/\D/g, '').slice(0, 12);
const avecEspaces = (v: string) => v.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

function Formulaire({ produit }: { produit?: Produit }) {
  const router = useRouter();
  const { enregistrerProduit } = useEtatDemo();
  const [nom, setNom] = useState(produit?.nom ?? '');
  const [categorie, setCategorie] = useState<CategorieProduit>(
    produit?.categorie ?? 'riz'
  );
  const [unite, setUnite] = useState(produit?.unite ?? UNITES_PRODUIT[0].unite);
  const [poids, setPoids] = useState(
    String(produit?.poidsUnitaireKg ?? UNITES_PRODUIT[0].poidsKg)
  );
  const [photo, setPhoto] = useState(produit?.photoSimulee ?? false);
  const [paliers, setPaliers] = useState<SaisiePalier[]>(
    produit?.paliers.map((p) => ({
      quantite: String(p.quantiteMin),
      prix: String(p.prixUnitaire),
    })) ?? [{ quantite: '1', prix: '' }]
  );
  const [erreur, setErreur] = useState<string | null>(null);

  function changerUnite(valeur: string) {
    setUnite(valeur);
    const reglage = UNITES_PRODUIT.find((u) => u.unite === valeur);
    if (reglage) setPoids(String(reglage.poidsKg));
  }

  function changerPalier(rang: number, champ: keyof SaisiePalier, valeur: string) {
    setPaliers((courant) =>
      courant.map((p, i) => (i === rang ? { ...p, [champ]: chiffresSeuls(valeur) } : p))
    );
    setErreur(null);
  }

  function enregistrer(e: FormEvent) {
    e.preventDefault();
    const poidsKg = Number(poids.replace(',', '.'));
    const probleme = verifierProduit(nom, poidsKg, paliers);
    if (probleme) {
      setErreur(probleme);
      return;
    }
    const nouveaux = construirePaliers(paliers, unite, produit?.paliers);
    enregistrerProduit({
      id: produit?.id ?? `prod-${Date.now()}`,
      nom: nom.trim(),
      categorie,
      vendeurId: GROSSISTE_DEMO_ID,
      unite,
      poidsUnitaireKg: poidsKg,
      quantiteMin: nouveaux[0].quantiteMin,
      monnaie: produit?.monnaie ?? MONNAIE,
      image: produit?.image ?? '',
      photoSimulee: photo,
      description: produit?.description ?? '',
      paliers: nouveaux,
      fictif: true,
    });
    router.push('/grossiste/produits');
  }

  return (
    <form onSubmit={enregistrer} noValidate className="space-y-3">
      <label className="block text-sm font-semibold">
        Nom du produit
        <input
          value={nom}
          onChange={(e) => {
            setNom(e.target.value);
            setErreur(null);
          }}
          maxLength={60}
          placeholder="Ex. Riz local 50 kg"
          className={CHAMP}
        />
      </label>
      <label className="block text-sm font-semibold">
        Catégorie
        <select
          value={categorie}
          onChange={(e) => setCategorie(e.target.value as CategorieProduit)}
          className={CHAMP}
        >
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.libelle}
            </option>
          ))}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className="block text-sm font-semibold">
          Unité
          <select value={unite} onChange={(e) => changerUnite(e.target.value)} className={CHAMP}>
            {UNITES_PRODUIT.map((u) => (
              <option key={u.unite} value={u.unite}>
                {u.unite}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-semibold">
          Poids d’un {unite} (kg)
          <input
            inputMode="decimal"
            value={poids}
            onChange={(e) => {
              setPoids(e.target.value.replace(/[^\d.,]/g, '').slice(0, 6));
              setErreur(null);
            }}
            className={CHAMP}
          />
        </label>
      </div>

      {photo ? (
        <p className="text-sm text-emerald-800">✓ Photo ajoutée (démo)</p>
      ) : (
        <Bouton variante="secondaire" onClick={() => setPhoto(true)}>
          Ajouter une photo (démo)
        </Bouton>
      )}

      {paliers.map((palier, i) => (
        <Carte key={i} className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold">Palier {i + 1}</p>
            {i > 0 && i === paliers.length - 1 ? (
              <button
                type="button"
                onClick={() => setPaliers(paliers.slice(0, -1))}
                className="min-h-[48px] px-2 text-sm font-semibold text-red-700 underline cursor-pointer"
              >
                Retirer
              </button>
            ) : null}
          </div>
          <div className="grid grid-cols-2 gap-2 items-end">
            <label className="block text-sm font-semibold">
              Dès ({unite}s)
              <input
                inputMode="numeric"
                value={palier.quantite}
                onChange={(e) => changerPalier(i, 'quantite', e.target.value)}
                className={CHAMP}
              />
            </label>
            <label className="block text-sm font-semibold">
              Prix du {unite} ({MONNAIE})
              <input
                inputMode="numeric"
                value={avecEspaces(palier.prix)}
                onChange={(e) => changerPalier(i, 'prix', e.target.value)}
                className={CHAMP}
              />
            </label>
          </div>
        </Carte>
      ))}
      {paliers.length < NB_PALIERS_MAX ? (
        <Bouton
          variante="secondaire"
          onClick={() => setPaliers([...paliers, { quantite: '', prix: '' }])}
        >
          Ajouter un palier
        </Bouton>
      ) : null}

      {erreur ? (
        <p role="alert" className="text-sm font-semibold text-red-700">
          {erreur}
        </p>
      ) : null}
      <Bouton type="submit">Enregistrer le produit</Bouton>
    </form>
  );
}

function Contenu() {
  const id = useSearchParams().get('id');
  const { etat, pret } = useEtatDemo();
  if (!pret) return <p className="text-sm">Chargement…</p>;
  const produit = etat.produits.find(
    (p) => p.id === id && p.vendeurId === GROSSISTE_DEMO_ID
  );
  if (id && !produit) {
    return (
      <div className="space-y-3">
        <Carte>
          <p className="text-sm">Produit introuvable.</p>
        </Carte>
        <LienBouton href="/grossiste/produits">Retour à mes produits</LienBouton>
      </div>
    );
  }
  return <Formulaire key={id ?? 'nouveau'} produit={produit} />;
}

export default function FicheProduitGrossiste() {
  return (
    <div className="min-h-screen pb-8">
      <EnTete
        titre="Fiche à remplir"
        retourHref="/grossiste/produits"
        retourLibelle="Mes produits"
      />
      <main className="max-w-lg mx-auto px-4 py-4">
        <Suspense fallback={<p className="text-sm">Chargement…</p>}>
          <Contenu />
        </Suspense>
      </main>
    </div>
  );
}
