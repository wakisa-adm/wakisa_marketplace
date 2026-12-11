'use client';

import { BadgeVerifie } from '@/components/BadgeVerifie';
import { Bouton } from '@/components/Bouton';
import { Carte } from '@/components/Carte';
import { EnTete } from '@/components/EnTete';
import { useEtatDemo } from '@/components/EtatDemoProvider';
import { Prix } from '@/components/Prix';
import { NOM_PLATEFORME } from '@/lib/reglages';
import type { RoleDemo } from '@/lib/types';

const LIBELLES_ROLE: Record<RoleDemo, string> = {
  boutiquier: 'Boutiquier',
  grossiste: 'Grossiste',
  transporteur: 'Transporteur',
  admin: `Équipe ${NOM_PLATEFORME}`,
};

export default function AccueilProvisoire() {
  const { etat, reinitialiserDemo } = useEtatDemo();

  const vendeursParId = new Map(etat.grossistes.map((v) => [v.id, v]));

  return (
    <div className="min-h-screen pb-10">
      <EnTete
        titre="Socle du prototype (accueil provisoire)"
        sousTitre={`Rôle actif : ${LIBELLES_ROLE[etat.roleActif]} · Données factices (démo)`}
      />

      <main className="max-w-lg mx-auto px-4 py-4 space-y-4">
        <Carte className="bg-emerald-50 border-emerald-200">
          <p className="text-sm font-semibold text-emerald-950">
            Prototype {NOM_PLATEFORME} — Étape 1 prête
          </p>
          <p className="text-xs text-emerald-900 mt-1">
            {etat.produits.length} produits factices chargés,{' '}
            {etat.grossistes.length} grossistes vérifiés,{' '}
            {etat.tarifsLivraison.length} communes configurées. Changez de rôle
            dans le bandeau « Démo » en haut pour tester la sauvegarde locale.
          </p>
        </Carte>

        <section aria-label="Liste des produits de démonstration" className="space-y-3">
          <h2 className="text-base font-bold text-slate-900">
            Produits en gros ({etat.produits.length})
          </h2>

          {etat.produits.map((produit) => {
            const vendeur = vendeursParId.get(produit.vendeurId);
            const prixBase = produit.paliers[0]?.prixUnitaire ?? 0;
            const prixMin = Math.min(
              ...produit.paliers.map((p) => p.prixUnitaire)
            );

            return (
              <Carte key={produit.id} className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 leading-snug">
                      {produit.nom}
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {vendeur ? vendeur.nom : 'Grossiste démo'} ·{' '}
                      {vendeur ? vendeur.quartier : 'Madina'}
                    </p>
                  </div>
                  {vendeur?.verifie ? <BadgeVerifie /> : null}
                </div>

                <div className="flex items-baseline justify-between gap-2 border-t border-slate-100 pt-2">
                  <div>
                    <p className="text-xs text-slate-500">Prix unitaire</p>
                    <Prix
                      montant={prixBase}
                      monnaie={produit.monnaie}
                      suffixe={` / ${produit.unite}`}
                      className="text-lg font-bold text-slate-900"
                    />
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Meilleur palier</p>
                    <Prix
                      montant={prixMin}
                      monnaie={produit.monnaie}
                      prefixe="dès "
                      className="text-sm font-semibold text-emerald-700"
                    />
                  </div>
                </div>

                <ul className="text-xs text-slate-700 bg-slate-50 rounded-lg p-2.5 space-y-1">
                  {produit.paliers.map((palier) => (
                    <li
                      key={`${produit.id}-${palier.quantiteMin}`}
                      className="flex items-center justify-between gap-2"
                    >
                      <span>{palier.libelle}</span>
                      <Prix
                        montant={palier.prixUnitaire}
                        monnaie={produit.monnaie}
                        className="font-semibold text-slate-900"
                      />
                    </li>
                  ))}
                </ul>

                <p className="text-xs text-slate-500">
                  Commande min. : {produit.quantiteMin} {produit.unite}
                  {produit.quantiteMin > 1 ? 's' : ''} · Poids :{' '}
                  {produit.poidsUnitaireKg} kg / {produit.unite}
                </p>
              </Carte>
            );
          })}
        </section>

        <div className="pt-2">
          <Bouton variante="secondaire" onClick={reinitialiserDemo}>
            Réinitialiser la démo
          </Bouton>
        </div>
      </main>
    </div>
  );
}
