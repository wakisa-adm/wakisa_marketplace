// Écran 11 · Remise au coursier
'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { Bouton, LienBouton } from '@/components/Bouton';
import { Carte } from '@/components/Carte';
import { EnTete } from '@/components/EnTete';
import { useEtatDemo } from '@/components/EtatDemoProvider';
import { quantiteAvecUnite } from '@/lib/catalogue';
import { LIBELLES_STATUT, rangSuivi } from '@/lib/commande';
import { formatPrix } from '@/lib/format';
import {
  DELAI_VERSEMENT_VENDEUR_H,
  DUREE_SCAN_DEMO_MS,
  GROSSISTE_DEMO_ID,
  REGLE_PAIEMENT_VENDEUR,
} from '@/lib/reglages';
import type { Commande } from '@/lib/types';

const A_REMETTRE = ['payee', 'a_payer_livraison', 'preparee'];

function Resume({ commande }: { commande: Commande }) {
  return (
    <>
      <p className="font-bold leading-snug">{commande.produitNom}</p>
      <p>
        {quantiteAvecUnite(commande.quantite, commande.unite)} · {commande.commune}
      </p>
      <p className="text-slate-600">{LIBELLES_STATUT[commande.statut]}</p>
    </>
  );
}

/** Faux viseur de caméra : valide tout seul après quelques secondes. */
function Viseur({ onValide, onAnnuler }: { onValide: () => void; onAnnuler: () => void }) {
  useEffect(() => {
    const minuteur = window.setTimeout(onValide, DUREE_SCAN_DEMO_MS);
    return () => window.clearTimeout(minuteur);
  }, [onValide]);

  return (
    <div className="space-y-3">
      <div className="rounded-xl bg-slate-900 text-white p-6 text-center space-y-4">
        <p className="text-xs font-bold uppercase text-amber-300">
          Démo · aucune caméra n’est utilisée
        </p>
        <div className="relative mx-auto w-48 h-48" aria-hidden="true">
          <span className="absolute left-0 top-0 w-10 h-10 border-l-4 border-t-4 border-white" />
          <span className="absolute right-0 top-0 w-10 h-10 border-r-4 border-t-4 border-white" />
          <span className="absolute left-0 bottom-0 w-10 h-10 border-l-4 border-b-4 border-white" />
          <span className="absolute right-0 bottom-0 w-10 h-10 border-r-4 border-b-4 border-white" />
          <span className="absolute inset-x-4 top-1/2 h-0.5 bg-emerald-400" />
        </div>
        <p role="status" className="text-sm">
          Scan du QR du coursier…
        </p>
      </div>
      <Bouton variante="secondaire" onClick={onAnnuler}>
        Annuler
      </Bouton>
    </div>
  );
}

function Detail({ commande }: { commande: Commande }) {
  const { marquerPrete, remettreAuCoursier } = useEtatDemo();
  const [scan, setScan] = useState(false);
  const [valide] = useState(() => () => remettreAuCoursier(commande.id));
  const aRemettre = A_REMETTRE.includes(commande.statut);
  const remise = rangSuivi(commande.statut) >= rangSuivi('remise_coursier');

  if (scan && commande.statut === 'preparee') {
    return <Viseur onValide={valide} onAnnuler={() => setScan(false)} />;
  }

  return (
    <div className="space-y-3">
      <Carte className="text-sm space-y-1">
        <Resume commande={commande} />
      </Carte>

      {commande.statut === 'payee' || commande.statut === 'a_payer_livraison' ? (
        <>
          <p className="text-sm">Préparez la marchandise, puis touchez le bouton.</p>
          <Bouton onClick={() => marquerPrete(commande.id)}>Commande prête</Bouton>
        </>
      ) : null}

      {commande.statut === 'preparee' ? (
        <>
          <p className="text-sm">Le coursier vous montre son QR code.</p>
          <Bouton onClick={() => setScan(true)}>Scanner le QR du coursier</Bouton>
        </>
      ) : null}

      {remise ? (
        <Carte className="bg-emerald-50 border-emerald-200 text-sm space-y-1">
          <p className="font-bold text-emerald-900">✓ Marchandise remise au coursier</p>
          {commande.paiement?.vendeurPaye ? (
            <p>
              Démo : {formatPrix(commande.paiement.montantVendeur)} envoyés sur votre
              mobile money.
            </p>
          ) : REGLE_PAIEMENT_VENDEUR === 'au_code_remise' ? (
            <p>
              Vous serez payé quand l’acheteur donne son code (versement sous{' '}
              {DELAI_VERSEMENT_VENDEUR_H} h).
            </p>
          ) : (
            <p>Vous serez payé après l’encaissement chez l’acheteur.</p>
          )}
        </Carte>
      ) : null}

      {!aRemettre && !remise ? (
        <p className="text-sm">Cette commande n’est pas encore payée.</p>
      ) : null}

      <LienBouton href="/grossiste" variante="secondaire">
        Retour à mon espace
      </LienBouton>
    </div>
  );
}

function Contenu() {
  const id = useSearchParams().get('id');
  const { etat, pret } = useEtatDemo();
  if (!pret) return <p className="text-sm">Chargement…</p>;
  const miennes = etat.commandes.filter((c) => c.vendeurId === GROSSISTE_DEMO_ID);

  if (id) {
    const commande = miennes.find((c) => c.id === id);
    if (commande) return <Detail key={commande.id} commande={commande} />;
  }

  const liste = miennes.filter((c) => A_REMETTRE.includes(c.statut));
  return (
    <div className="space-y-2">
      {liste.length === 0 ? (
        <>
          <p className="text-sm text-slate-600">Aucune commande à remettre.</p>
          <LienBouton href="/grossiste">Retour à mon espace</LienBouton>
        </>
      ) : null}
      {liste.map((c, rang) => (
        <Carte key={c.id} className="text-sm space-y-1">
          <Resume commande={c} />
          <LienBouton
            href={`/grossiste/remise?id=${c.id}`}
            variante={rang === 0 ? 'primaire' : 'secondaire'}
          >
            Choisir
          </LienBouton>
        </Carte>
      ))}
    </div>
  );
}

export default function RemiseCoursier() {
  return (
    <div className="min-h-screen pb-8">
      <EnTete titre="Remise au coursier" retourHref="/grossiste" />
      <main className="max-w-lg mx-auto px-4 py-4 space-y-2">
        <p className="text-xs text-slate-500">Démo : le scan est simulé.</p>
        <Suspense fallback={<p className="text-sm">Chargement…</p>}>
          <Contenu />
        </Suspense>
      </main>
    </div>
  );
}
