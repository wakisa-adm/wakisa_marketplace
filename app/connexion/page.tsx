// Écran 19 · Connexion
'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';
import { Bouton } from '@/components/Bouton';
import { Carte } from '@/components/Carte';
import { EnTete } from '@/components/EnTete';
import { useEtatDemo } from '@/components/EtatDemoProvider';
import { formatTelephone, normaliserTelephone } from '@/lib/format';
import { CODE_SMS_DEMO } from '@/lib/reglages';
import { ESPACE_PAR_ROLE, estRoleDemo, LIBELLES_ROLE } from '@/lib/roles';

function FormulaireConnexion() {
  const params = useSearchParams();
  const router = useRouter();
  const { connecter } = useEtatDemo();
  const roleParam = params.get('role');

  const [etape, setEtape] = useState<'numero' | 'code'>('numero');
  const [numero, setNumero] = useState('');
  const [code, setCode] = useState('');
  const [chiffres, setChiffres] = useState('');
  const [erreur, setErreur] = useState('');

  if (!estRoleDemo(roleParam)) {
    return (
      <Carte>
        <p className="text-sm text-slate-700">
          Choisissez d’abord votre profil.
        </p>
        <Link
          href="/profil"
          className="inline-block mt-2 text-sm font-semibold text-emerald-700 underline"
        >
          Choisir mon profil
        </Link>
      </Carte>
    );
  }
  const role = roleParam;

  function envoyerNumero(e: FormEvent) {
    e.preventDefault();
    const n = normaliserTelephone(numero);
    if (!n) {
      setErreur('Numéro non valable. Exemple : 620 00 01 01');
      return;
    }
    setErreur('');
    setChiffres(n);
    setEtape('code');
  }

  function envoyerCode(e: FormEvent) {
    e.preventDefault();
    if (code !== CODE_SMS_DEMO) {
      setErreur('Code incorrect. Essayez encore.');
      return;
    }
    connecter(formatTelephone(chiffres), role);
    router.push(ESPACE_PAR_ROLE[role]);
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        Profil : <strong>{LIBELLES_ROLE[role]}</strong>
      </p>

      {etape === 'numero' ? (
        <form onSubmit={envoyerNumero} className="space-y-3">
          <label htmlFor="numero" className="block text-sm font-semibold">
            Votre numéro de téléphone
          </label>
          <div className="flex items-center gap-2">
            <span className="text-base font-semibold text-slate-700">+224</span>
            <input
              id="numero"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={numero}
              onChange={(e) => setNumero(e.target.value)}
              placeholder="620 00 01 01"
              className="flex-1 min-h-[48px] rounded-lg border border-slate-300 bg-white px-3 text-base"
            />
          </div>
          {erreur ? (
            <p role="alert" className="text-sm text-red-700">
              {erreur}
            </p>
          ) : null}
          <Bouton type="submit">Recevoir le code</Bouton>
        </form>
      ) : (
        <form onSubmit={envoyerCode} className="space-y-3">
          <div
            role="status"
            className="rounded-2xl rounded-bl-sm bg-slate-800 text-white px-4 py-3 text-sm"
          >
            <p className="text-[11px] uppercase tracking-wide text-slate-300">
              SMS (démo)
            </p>
            <p className="mt-0.5">Votre code est {CODE_SMS_DEMO}</p>
          </div>
          <label htmlFor="code" className="block text-sm font-semibold">
            Code à 4 chiffres
          </label>
          <input
            id="code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={4}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            className="w-full min-h-[48px] rounded-lg border border-slate-300 bg-white px-3 text-xl tracking-[0.5em] text-center"
          />
          {erreur ? (
            <p role="alert" className="text-sm text-red-700">
              {erreur}
            </p>
          ) : null}
          <Bouton type="submit">Se connecter</Bouton>
          <Bouton
            variante="secondaire"
            onClick={() => {
              setEtape('numero');
              setCode('');
              setErreur('');
            }}
          >
            Changer de numéro
          </Bouton>
        </form>
      )}
    </div>
  );
}

export default function Connexion() {
  return (
    <div className="min-h-screen pb-8">
      <EnTete titre="Connexion" retourHref="/profil" />
      <main className="max-w-lg mx-auto px-4 py-4 space-y-3">
        <p className="text-xs text-slate-500">
          Démo : aucun vrai SMS n’est envoyé. Tout numéro guinéen est accepté.
        </p>
        <Suspense fallback={<p className="text-sm">Chargement…</p>}>
          <FormulaireConnexion />
        </Suspense>
      </main>
    </div>
  );
}
