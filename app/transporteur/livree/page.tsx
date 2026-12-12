// Écran 39 · Livraison confirmée
'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { LienBouton } from '@/components/Bouton';
import { Carte } from '@/components/Carte';
import { EnTete } from '@/components/EnTete';
import { useEtatDemo } from '@/components/EtatDemoProvider';
import { quantiteAvecUnite } from '@/lib/catalogue';
import { formatDateHeure, formatPrix } from '@/lib/format';
import { estRefuseeParAcheteur } from '@/lib/transport';

function Contenu() {
  const id = useSearchParams().get('id');
  const { etat, pret, photosRemise } = useEtatDemo();
  if (!pret) return <p className="text-sm">Chargement…</p>;
  const commande = etat.commandes.find((c) => c.id === id);
  const livree =
    commande &&
    !estRefuseeParAcheteur(commande) &&
    (commande.statut === 'livree' || commande.statut === 'cloturee');

  if (!commande || !livree) {
    return (
      <div className="space-y-3">
        <Carte>
          <p className="text-sm">Cette livraison n’est pas encore confirmée.</p>
        </Carte>
        <LienBouton href="/transporteur">Retour aux missions</LienBouton>
      </div>
    );
  }

  const coursier = etat.transporteurs.find((t) => t.id === commande.transport?.transporteurId);

  return (
    <div className="space-y-3">
      <Carte className="bg-emerald-50 border-emerald-300 text-center space-y-1">
        <p className="text-3xl" aria-hidden="true">
          ✓
        </p>
        <p className="text-lg font-bold text-emerald-900">Livraison confirmée</p>
        <p className="text-sm">
          {quantiteAvecUnite(commande.quantite, commande.unite)} · {commande.produitNom}
        </p>
        {commande.codeRemise.valideLe ? (
          <p className="text-xs text-slate-600">
            Remise validée le {formatDateHeure(commande.codeRemise.valideLe)}
          </p>
        ) : null}
      </Carte>
      <Carte className="text-sm space-y-2">
        <p className="font-semibold">Preuve de remise</p>
        {photosRemise[commande.id] ? (
          <>
            <img
              src={photosRemise[commande.id]}
              alt="Photo de la marchandise à la remise"
              className="w-full max-h-64 rounded-lg object-contain bg-slate-200"
            />
            <p className="text-xs text-slate-500">
              Démo : la photo reste sur ce téléphone, elle n’est pas envoyée.
            </p>
          </>
        ) : (
          <div className="h-24 rounded-lg bg-slate-200 flex items-center justify-center text-slate-600">
            Photo de remise (démo)
          </div>
        )}
      </Carte>
      <Carte className="text-sm">
        {commande.livraisonAConvenir ? (
          <p>Rémunération sur devis, à régler avec le vendeur (démo).</p>
        ) : (
          <p>
            Paiement envoyé sur votre mobile money (démo) :{' '}
            <strong>{formatPrix(commande.fraisLivraison)}</strong>
            {coursier ? ` · ${coursier.mobileMoney}` : ''}
          </p>
        )}
      </Carte>
      <LienBouton href="/transporteur">Retour aux missions</LienBouton>
    </div>
  );
}

export default function LivraisonConfirmee() {
  return (
    <div className="min-h-screen pb-8">
      <EnTete titre="Livraison confirmée" retourHref="/transporteur" retourLibelle="Missions" />
      <main className="max-w-lg mx-auto px-4 py-4">
        <Suspense fallback={<p className="text-sm">Chargement…</p>}>
          <Contenu />
        </Suspense>
      </main>
    </div>
  );
}
