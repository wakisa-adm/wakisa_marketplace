// Écran 38 · Mission en cours
'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { Bouton, LienBouton } from '@/components/Bouton';
import { Carte } from '@/components/Carte';
import { EnTete } from '@/components/EnTete';
import { useEtatDemo } from '@/components/EtatDemoProvider';
import { MessageRefus } from '@/components/MessageRefus';
import { ResumeMission } from '@/components/ResumeMission';
import { estRefuseeParAcheteur } from '@/lib/transport';

const ETAPES = ['Retrait au marché', 'En route', 'Livraison'];

function Contenu() {
  const id = useSearchParams().get('id');
  const { etat, pret, partirMission } = useEtatDemo();
  if (!pret) return <p className="text-sm">Chargement…</p>;
  const commande = etat.commandes.find((c) => c.id === id && c.transport);
  if (!commande) {
    return (
      <div className="space-y-3">
        <Carte>
          <p className="text-sm">Mission introuvable.</p>
        </Carte>
        <LienBouton href="/transporteur">Retour aux missions</LienBouton>
      </div>
    );
  }

  const vendeur = etat.grossistes.find((v) => v.id === commande.vendeurId);
  const acheteur = etat.boutiquiers.find((b) => b.id === commande.boutiquierId);
  const refusee = estRefuseeParAcheteur(commande);
  const livree = !refusee && (commande.statut === 'livree' || commande.statut === 'cloturee');
  const rang = commande.statut === 'remise_coursier' ? 1 : commande.statut === 'en_route' ? 2 : 3;
  const cmd = commande;

  return (
    <div className="space-y-3">
      <Carte>
        <ResumeMission commande={commande} />
      </Carte>

      {refusee ? (
        <MessageRefus commande={commande} />
      ) : (
        <ol className="space-y-1.5">
          {ETAPES.map((libelle, i) => {
            const fait = i < rang;
            const courant = i === rang && !livree;
            return (
              <li
                key={libelle}
                aria-current={courant ? 'step' : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${
                  courant ? 'bg-emerald-100 font-bold text-emerald-900' : fait ? '' : 'text-slate-400'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center text-xs font-bold ${
                    fait || courant ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {fait ? '✓' : i + 1}
                </span>
                {libelle}
              </li>
            );
          })}
        </ol>
      )}

      <Carte className="text-sm space-y-2">
        <p className="font-semibold">Contacts (numéros fictifs)</p>
        <p>
          Vendeur : {vendeur?.nom}
          <br />
          <span className="text-slate-600">{vendeur?.telephone}</span>
        </p>
        <p>
          Acheteur : {acheteur?.nom}
          <br />
          <span className="text-slate-600">
            {acheteur?.telephone} · {commande.adresseRepere}
          </span>
        </p>
      </Carte>

      {!refusee && commande.statut === 'remise_coursier' ? (
        <Bouton onClick={() => partirMission(cmd.id)}>Je pars</Bouton>
      ) : null}
      {!refusee && commande.statut === 'en_route' ? (
        <LienBouton href={`/transporteur/code?id=${commande.id}`}>
          Saisir le code de remise
        </LienBouton>
      ) : null}
      {livree ? (
        <LienBouton href={`/transporteur/livree?id=${commande.id}`}>
          Voir la livraison confirmée
        </LienBouton>
      ) : null}
      {refusee ? (
        <LienBouton href="/transporteur" variante="secondaire">
          Retour aux missions
        </LienBouton>
      ) : null}
    </div>
  );
}

export default function MissionEnCours() {
  return (
    <div className="min-h-screen pb-8">
      <EnTete titre="Mission en cours" retourHref="/transporteur" retourLibelle="Missions" />
      <main className="max-w-lg mx-auto px-4 py-4">
        <Suspense fallback={<p className="text-sm">Chargement…</p>}>
          <Contenu />
        </Suspense>
      </main>
    </div>
  );
}
