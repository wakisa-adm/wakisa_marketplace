// Écran 8 · Suivi et code de remise
'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect } from 'react';
import { LienBouton } from '@/components/Bouton';
import { Carte } from '@/components/Carte';
import { EnTete } from '@/components/EnTete';
import { EtapesCommande } from '@/components/EtapesCommande';
import { useEtatDemo } from '@/components/EtatDemoProvider';
import { Prix } from '@/components/Prix';
import { QrCode } from '@/components/QrCode';
import { MESSAGE_LIVRAISON_A_CONVENIR, quantiteAvecUnite } from '@/lib/catalogue';
import { LIBELLES_DECISION } from '@/lib/admin';
import { LIBELLES_STATUT } from '@/lib/commande';
import { DELAI_LITIGE_H } from '@/lib/reglages';

function Contenu() {
  const id = useSearchParams().get('id');
  const router = useRouter();
  const { etat, pret } = useEtatDemo();
  const commande = etat.commandes.find((c) => c.id === id);

  useEffect(() => {
    if (commande?.statut === 'creee') router.replace(`/paiement?id=${commande.id}`);
  }, [commande, router]);

  if (!commande || commande.statut === 'creee') {
    return (
      <Carte>
        <p className="text-sm">
          {pret && !commande ? 'Commande introuvable.' : 'Chargement…'}
        </p>
        <Link href="/catalogue" className="text-sm font-semibold text-emerald-700 underline">
          Retour au catalogue
        </Link>
      </Carte>
    );
  }

  const enLitige =
    commande.statut === 'refusee' || commande.statut === 'litige' || !!commande.litige;
  const termine = commande.statut === 'livree' || commande.statut === 'cloturee';

  return (
    <div className="space-y-3">
      <Carte className="space-y-1">
        <p className="font-bold">{commande.produitNom}</p>
        <p className="text-sm text-slate-700">
          {quantiteAvecUnite(commande.quantite, commande.unite)} · {commande.commune}
        </p>
        <Prix montant={commande.total} />
        {commande.livraisonAConvenir ? (
          <p className="text-sm text-amber-800">
            Hors livraison. {MESSAGE_LIVRAISON_A_CONVENIR}.
          </p>
        ) : null}
        <p className="text-sm">
          Statut : <strong>{LIBELLES_STATUT[commande.statut]}</strong>
        </p>
      </Carte>

      {enLitige ? (
        <Carte className="bg-amber-50 border-amber-300 text-sm text-amber-900 space-y-1">
          <p className="font-semibold">Vous avez refusé la marchandise.</p>
          {commande.litige?.decision ? (
            <p className="font-semibold">
              Décision : {LIBELLES_DECISION[commande.litige.decision]}.
            </p>
          ) : (
            <p>
              Seule la course est facturée au vendeur, décision sous {DELAI_LITIGE_H} h.
            </p>
          )}
        </Carte>
      ) : (
        <EtapesCommande statut={commande.statut} />
      )}

      {!enLitige && !termine ? (
        <Carte className="text-center space-y-2">
          <p className="text-sm font-semibold">Votre code de remise</p>
          <p
            data-testid="code-remise"
            className="text-4xl font-bold tracking-[0.4em] text-emerald-800"
          >
            {commande.codeRemise.code}
          </p>
          <div className="flex justify-center">
            <QrCode valeur={commande.codeRemise.code} />
          </div>
          <p className="text-sm text-slate-700">
            Vérifiez la marchandise avant de donner votre code.
          </p>
          <p className="text-xs text-slate-500">Démo : code et QR fictifs.</p>
        </Carte>
      ) : null}

      {commande.statut === 'en_route' ? (
        <LienBouton href={`/refus?id=${commande.id}`} variante="secondaire">
          Je refuse la marchandise
        </LienBouton>
      ) : null}
    </div>
  );
}

export default function Suivi() {
  return (
    <div className="min-h-screen pb-8">
      <EnTete titre="Suivi de commande" retourHref="/catalogue" retourLibelle="Catalogue" />
      <main className="max-w-lg mx-auto px-4 py-4">
        <Suspense fallback={<p className="text-sm">Chargement…</p>}>
          <Contenu />
        </Suspense>
      </main>
    </div>
  );
}
