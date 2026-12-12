// Écran 13 · Gestion des produits (liste)
'use client';

import { LienBouton } from '@/components/Bouton';
import { Carte } from '@/components/Carte';
import { EnTete } from '@/components/EnTete';
import { useEtatDemo } from '@/components/EtatDemoProvider';
import { Prix } from '@/components/Prix';
import { VignetteProduit } from '@/components/VignetteProduit';
import { prixLePlusBas, quantiteAvecUnite } from '@/lib/catalogue';
import { GROSSISTE_DEMO_ID } from '@/lib/reglages';

export default function MesProduits() {
  const { etat, pret } = useEtatDemo();
  const produits = etat.produits.filter((p) => p.vendeurId === GROSSISTE_DEMO_ID);

  return (
    <div className="min-h-screen pb-8">
      <EnTete titre="Mes produits" retourHref="/grossiste" />
      <main className="max-w-lg mx-auto px-4 py-4 space-y-3">
        {!pret ? (
          <p className="text-sm">Chargement…</p>
        ) : (
          <>
            <LienBouton href="/grossiste/produits/fiche">Ajouter un produit</LienBouton>
            <ul className="space-y-2">
              {produits.map((produit) => (
                <li key={produit.id}>
                  <Carte className="space-y-3">
                    <div className="flex gap-3">
                      <VignetteProduit produit={produit} />
                      <div className="min-w-0 space-y-1">
                        <p className="font-bold leading-snug">{produit.nom}</p>
                        <Prix
                          montant={prixLePlusBas(produit)}
                          monnaie={produit.monnaie}
                          prefixe="dès "
                          className="text-base font-bold text-emerald-800"
                        />
                        <p className="text-xs text-slate-600">
                          Minimum : {quantiteAvecUnite(produit.quantiteMin, produit.unite)}
                        </p>
                      </div>
                    </div>
                    <LienBouton
                      href={`/grossiste/produits/fiche?id=${produit.id}`}
                      variante="secondaire"
                    >
                      Modifier
                    </LienBouton>
                  </Carte>
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
    </div>
  );
}
