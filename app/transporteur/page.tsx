// Écran 29 · Espace transporteur
'use client';

import { LienBouton } from '@/components/Bouton';
import { Carte } from '@/components/Carte';
import { EnTete } from '@/components/EnTete';
import { useEtatDemo } from '@/components/EtatDemoProvider';
import { ResumeMission } from '@/components/ResumeMission';
import { estMissionProposee, estRefuseeParAcheteur } from '@/lib/transport';

export default function EspaceTransporteur() {
  const { etat, pret } = useEtatDemo();
  const proposees = etat.commandes.filter((c) => estMissionProposee(c, etat.missionsRefusees));
  const enCours = etat.commandes.filter(
    (c) => c.transport && (c.statut === 'remise_coursier' || c.statut === 'en_route')
  );
  const terminees = etat.commandes
    .filter((c) => c.transport && !enCours.includes(c))
    .reverse();

  return (
    <div className="min-h-screen pb-8">
      <EnTete
        titre="Espace transporteur"
        sousTitre="Coursiers moto, tricycle et camionnette (démo)"
        retourHref="/"
      />
      <main className="max-w-lg mx-auto px-4 py-4 space-y-4">
        {!pret ? (
          <p className="text-sm">Chargement…</p>
        ) : (
          <>
            <section className="space-y-2">
              <h2 className="text-base font-bold">Missions proposées ({proposees.length})</h2>
              {proposees.length === 0 ? (
                <p className="text-sm text-slate-600">
                  Aucune mission pour le moment. Une mission arrive quand un grossiste
                  remet une commande au coursier.
                </p>
              ) : null}
              {proposees.map((c, rang) => (
                <Carte key={c.id} className="space-y-3">
                  <ResumeMission commande={c} />
                  <LienBouton
                    href={`/transporteur/mission?id=${c.id}`}
                    variante={rang === 0 ? 'primaire' : 'secondaire'}
                  >
                    Voir la mission
                  </LienBouton>
                </Carte>
              ))}
            </section>

            {enCours.length > 0 ? (
              <section className="space-y-2">
                <h2 className="text-base font-bold">Missions en cours ({enCours.length})</h2>
                {enCours.map((c) => (
                  <Carte key={c.id} className="space-y-3">
                    <ResumeMission commande={c} />
                    <LienBouton href={`/transporteur/en-cours?id=${c.id}`}>Continuer</LienBouton>
                  </Carte>
                ))}
              </section>
            ) : null}

            {terminees.length > 0 ? (
              <section className="space-y-2">
                <h2 className="text-base font-bold">Missions terminées</h2>
                {terminees.map((c) => (
                  <Carte key={c.id} className="space-y-1">
                    <ResumeMission commande={c} />
                    <p className="text-sm text-slate-600">
                      {estRefuseeParAcheteur(c) ? 'Refusée par l’acheteur' : 'Livrée'}
                    </p>
                  </Carte>
                ))}
              </section>
            ) : null}
          </>
        )}
      </main>
    </div>
  );
}
