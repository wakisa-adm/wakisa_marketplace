// Écran 20 · Paiement
'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { Bouton } from '@/components/Bouton';
import { Carte } from '@/components/Carte';
import { EnTete } from '@/components/EnTete';
import { useEtatDemo } from '@/components/EtatDemoProvider';
import { Prix } from '@/components/Prix';
import { quantiteAvecUnite } from '@/lib/catalogue';
import type { Paiement as Paiement_ } from '@/lib/types';

type Mode = Paiement_['mode'];

const MODES: { id: Mode; libelle: string; aide: string }[] = [
  { id: 'orange_money', libelle: 'Orange Money', aide: 'Payer avec mon mobile' },
  { id: 'areeba', libelle: 'Areeba', aide: 'Payer avec mon mobile' },
  { id: 'livraison', libelle: 'Paiement à la livraison', aide: 'Je paie au coursier' },
];

function Contenu() {
  const id = useSearchParams().get('id');
  const router = useRouter();
  const { etat, pret, payerCommande } = useEtatDemo();
  const commande = etat.commandes.find((c) => c.id === id);
  const [mode, setMode] = useState<Mode>('orange_money');
  const [confirmation, setConfirmation] = useState(false);

  useEffect(() => {
    if (commande && commande.statut !== 'creee') {
      router.replace(`/suivi?id=${commande.id}`);
    }
  }, [commande, router]);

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
  if (commande.statut !== 'creee') {
    return <p className="text-sm">Chargement…</p>;
  }

  const libelleMode = MODES.find((m) => m.id === mode)?.libelle ?? '';

  function valider() {
    if (!commande) return;
    if (mode === 'livraison') {
      payerCommande(commande.id, mode);
      router.push(`/suivi?id=${commande.id}`);
    } else {
      setConfirmation(true);
    }
  }

  function confirmerMobileMoney() {
    if (!commande) return;
    payerCommande(commande.id, mode);
    router.push(`/suivi?id=${commande.id}`);
  }

  if (confirmation) {
    return (
      <div className="space-y-3">
        <Carte className="bg-amber-50 border-amber-300 space-y-3">
          <p className="text-xs font-bold uppercase text-amber-900">
            Démo · {libelleMode}
          </p>
          <p className="text-sm">
            Confirmez le paiement de <strong><Prix montant={commande.total} className="font-bold" /></strong>{' '}
            à Wakisa.
          </p>
          <p className="text-sm font-semibold text-amber-900">
            Démo : aucun argent n’est débité.
          </p>
        </Carte>
        <Bouton onClick={confirmerMobileMoney}>Confirmer le paiement</Bouton>
        <Bouton variante="secondaire" onClick={() => setConfirmation(false)}>
          Retour
        </Bouton>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <Carte className="space-y-1 text-sm">
        <p className="font-bold text-base">{commande.produitNom}</p>
        {commande.offreId ? (
          <>
            <p className="text-slate-600">
              Offre de {etat.grossistes.find((v) => v.id === commande.vendeurId)?.nom}
            </p>
            <div className="flex justify-between">
              <span>{quantiteAvecUnite(commande.quantite, commande.unite)}</span>
              <Prix montant={commande.sousTotal} className="font-semibold" />
            </div>
          </>
        ) : (
          <div className="flex justify-between">
            <span>{quantiteAvecUnite(commande.quantite, commande.unite)} × </span>
            <Prix montant={commande.prixUnitaire} className="font-semibold" />
          </div>
        )}
        <div className="flex justify-between gap-3">
          <span>Livraison ({commande.commune})</span>
          {commande.livraisonAConvenir ? (
            <span className="font-semibold text-right">À convenir avec le vendeur</span>
          ) : (
            <Prix montant={commande.fraisLivraison} className="font-semibold" />
          )}
        </div>
        <div className="flex justify-between border-t border-slate-200 pt-1 text-base">
          <span className="font-bold">
            {commande.livraisonAConvenir ? 'Total hors livraison' : 'Total'}
          </span>
          <Prix montant={commande.total} className="font-bold text-emerald-800" />
        </div>
      </Carte>

      <Carte className="text-sm">
        <p className="font-semibold">Adresse de livraison</p>
        <p>{commande.commune}</p>
        <p className="text-slate-600">Repère : {commande.adresseRepere}</p>
      </Carte>

      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold mb-1">Comment payer ?</legend>
        {MODES.map((m) => (
          <label
            key={m.id}
            className={`flex items-center gap-3 min-h-[56px] rounded-xl border px-4 cursor-pointer ${
              mode === m.id
                ? 'border-emerald-600 bg-emerald-50'
                : 'border-slate-300 bg-white'
            }`}
          >
            <input
              type="radio"
              name="mode"
              checked={mode === m.id}
              onChange={() => setMode(m.id)}
              className="w-5 h-5 accent-emerald-700"
            />
            <span>
              <span className="block font-semibold">{m.libelle}</span>
              <span className="block text-xs text-slate-600">{m.aide}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <Bouton onClick={valider}>
        {mode === 'livraison' ? 'Commander' : 'Payer'}
      </Bouton>
    </div>
  );
}

export default function Paiement() {
  return (
    <div className="min-h-screen pb-8">
      <EnTete titre="Paiement" retourHref="/catalogue" retourLibelle="Catalogue" />
      <main className="max-w-lg mx-auto px-4 py-4 space-y-2">
        <p className="text-xs text-slate-500">
          Démo : aucun vrai paiement n’est fait.
        </p>
        <Suspense fallback={<p className="text-sm">Chargement…</p>}>
          <Contenu />
        </Suspense>
      </main>
    </div>
  );
}
