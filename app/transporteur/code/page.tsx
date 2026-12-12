// Écran 38 · Mission en cours : saisie du code de remise
'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';
import { Bouton, LienBouton } from '@/components/Bouton';
import { Carte } from '@/components/Carte';
import { EnTete } from '@/components/EnTete';
import { useEtatDemo } from '@/components/EtatDemoProvider';
import { MessageRefus } from '@/components/MessageRefus';
import { NOM_PLATEFORME } from '@/lib/reglages';
import { estRefuseeParAcheteur } from '@/lib/transport';

function Contenu() {
  const id = useSearchParams().get('id');
  const router = useRouter();
  const { etat, pret, saisirCode } = useEtatDemo();
  const [saisie, setSaisie] = useState('');
  const [erreur, setErreur] = useState(false);
  if (!pret) return <p className="text-sm">Chargement…</p>;
  const commande = etat.commandes.find((c) => c.id === id && c.transport);
  const retour = (
    <LienBouton href={commande ? `/transporteur/en-cours?id=${commande.id}` : '/transporteur'} variante="secondaire">
      Retour à la mission
    </LienBouton>
  );

  if (!commande) {
    return (
      <div className="space-y-3">
        <Carte>
          <p className="text-sm">Mission introuvable.</p>
        </Carte>
        {retour}
      </div>
    );
  }
  if (estRefuseeParAcheteur(commande)) {
    return (
      <div className="space-y-3">
        <MessageRefus commande={commande} />
        {retour}
      </div>
    );
  }
  if (commande.statut !== 'en_route') {
    return (
      <div className="space-y-3">
        <Carte>
          <p className="text-sm">
            {commande.statut === 'cloturee' ? 'Code déjà validé.' : 'Partez d’abord en livraison.'}
          </p>
        </Carte>
        {retour}
      </div>
    );
  }

  const essais = commande.codeRemise.essaisRestants;
  const cmd = commande;

  function valider(e: FormEvent) {
    e.preventDefault();
    if (saisie.length !== 4) return;
    const resultat = saisirCode(cmd.id, saisie);
    if (resultat === 'bon') {
      router.push(`/transporteur/livree?id=${cmd.id}`);
      return;
    }
    setSaisie('');
    setErreur(true);
  }

  if (essais <= 0) {
    return (
      <div className="space-y-3">
        <Carte className="bg-red-50 border-red-300 text-sm text-red-900 space-y-1">
          <p className="font-bold">Code incorrect 3 fois.</p>
          <p>Plus d’essais. Contactez l’équipe {NOM_PLATEFORME} (démo).</p>
        </Carte>
        {retour}
      </div>
    );
  }

  return (
    <form onSubmit={valider} className="space-y-3">
      <p className="text-sm">
        Demandez le code à l’acheteur, après qu’il a vérifié la marchandise.
      </p>
      <label className="block text-sm font-semibold">
        Code de remise (4 chiffres)
        <input
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={4}
          value={saisie}
          onChange={(e) => {
            setSaisie(e.target.value.replace(/\D/g, '').slice(0, 4));
            setErreur(false);
          }}
          className="mt-1 w-full min-h-[56px] rounded-lg border border-slate-300 bg-white px-3 text-center text-3xl font-bold tracking-[0.5em]"
        />
      </label>
      {erreur ? (
        <p role="alert" className="text-sm font-semibold text-red-700">
          Code incorrect. Il reste {essais} essai{essais > 1 ? 's' : ''}.
        </p>
      ) : (
        <p className="text-xs text-slate-600">
          {essais} essai{essais > 1 ? 's' : ''} possible{essais > 1 ? 's' : ''}.
        </p>
      )}
      <Bouton type="submit" disabled={saisie.length !== 4}>
        Valider le code
      </Bouton>
      {retour}
    </form>
  );
}

export default function SaisieCode() {
  return (
    <div className="min-h-screen pb-8">
      <EnTete titre="Code de remise" retourHref="/transporteur" retourLibelle="Missions" />
      <main className="max-w-lg mx-auto px-4 py-4">
        <Suspense fallback={<p className="text-sm">Chargement…</p>}>
          <Contenu />
        </Suspense>
      </main>
    </div>
  );
}
