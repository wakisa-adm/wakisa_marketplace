// Écran 25 · Mission de transport
'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { Bouton, LienBouton } from '@/components/Bouton';
import { Carte } from '@/components/Carte';
import { EnTete } from '@/components/EnTete';
import { useEtatDemo } from '@/components/EtatDemoProvider';
import { ResumeMission } from '@/components/ResumeMission';
import { formatDateHeure } from '@/lib/format';
import { estMissionProposee, transporteurPour } from '@/lib/transport';

function Contenu() {
  const id = useSearchParams().get('id');
  const router = useRouter();
  const { etat, pret, accepterMission, refuserMission } = useEtatDemo();
  if (!pret) return <p className="text-sm">Chargement…</p>;
  const commande = etat.commandes.find((c) => c.id === id);

  if (!commande || !estMissionProposee(commande, etat.missionsRefusees)) {
    return (
      <div className="space-y-3">
        <Carte>
          <p className="text-sm">Cette mission n’est plus proposée.</p>
        </Carte>
        {commande?.transport ? (
          <LienBouton href={`/transporteur/en-cours?id=${commande.id}`}>
            Voir la mission en cours
          </LienBouton>
        ) : null}
        <LienBouton href="/transporteur" variante="secondaire">
          Retour aux missions
        </LienBouton>
      </div>
    );
  }

  const vendeur = etat.grossistes.find((v) => v.id === commande.vendeurId);
  const coursier = transporteurPour(commande, etat.transporteurs);
  const remiseLe = commande.historique.find((h) => h.statut === 'remise_coursier')?.date;
  const cmd = commande;

  return (
    <div className="space-y-3">
      <Carte>
        <ResumeMission commande={commande} />
      </Carte>
      <Carte className="text-sm space-y-1">
        <p>
          <span className="font-semibold">Retrait :</span> {vendeur?.nom}, {vendeur?.quartier}
        </p>
        <p>
          <span className="font-semibold">Livraison :</span> {commande.commune},{' '}
          {commande.adresseRepere}
        </p>
        {remiseLe ? (
          <p className="text-slate-600">Marchandise remise le {formatDateHeure(remiseLe)}</p>
        ) : null}
        {coursier ? <p className="text-slate-600">Coursier : {coursier.nom}</p> : null}
      </Carte>
      <Bouton
        onClick={() => {
          accepterMission(cmd.id);
          router.push(`/transporteur/en-cours?id=${cmd.id}`);
        }}
      >
        Accepter
      </Bouton>
      <Bouton
        variante="secondaire"
        onClick={() => {
          refuserMission(cmd.id);
          router.push('/transporteur');
        }}
      >
        Refuser
      </Bouton>
    </div>
  );
}

export default function Mission() {
  return (
    <div className="min-h-screen pb-8">
      <EnTete titre="Mission de transport" retourHref="/transporteur" retourLibelle="Missions" />
      <main className="max-w-lg mx-auto px-4 py-4">
        <Suspense fallback={<p className="text-sm">Chargement…</p>}>
          <Contenu />
        </Suspense>
      </main>
    </div>
  );
}
