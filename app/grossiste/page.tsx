// Écran 9 · Espace grossiste
'use client';

import { LienBouton } from '@/components/Bouton';
import { Carte } from '@/components/Carte';
import { EnTete } from '@/components/EnTete';
import { useEtatDemo } from '@/components/EtatDemoProvider';
import { Prix } from '@/components/Prix';
import { useMaintenant } from '@/components/useMaintenant';
import { quantiteAvecUnite } from '@/lib/catalogue';
import { LIBELLES_STATUT } from '@/lib/commande';
import { estExpiree, formatDate, formatTempsRestant } from '@/lib/devis';
import { DELAI_REPONSE_DEVIS_H, GROSSISTE_DEMO_ID } from '@/lib/reglages';

export default function EspaceGrossiste() {
  const { etat, pret } = useEtatDemo();
  const maintenant = useMaintenant(30_000);
  const moi = etat.grossistes.find((v) => v.id === GROSSISTE_DEMO_ID);

  const mesOffres = etat.offresDevis.filter((o) => o.vendeurId === GROSSISTE_DEMO_ID);
  const repondues = new Set(mesOffres.map((o) => o.demandeId));
  const aTraiter = etat.demandesDevis.filter((d) => {
    const produit = etat.produits.find((p) => p.id === d.produitId);
    return (
      d.statut === 'ouverte' &&
      !estExpiree(d, maintenant) &&
      !repondues.has(d.id) &&
      produit !== undefined &&
      moi?.categories.includes(produit.categorie)
    );
  });
  const aPreparer = etat.commandes.filter(
    (c) =>
      c.vendeurId === GROSSISTE_DEMO_ID &&
      ['payee', 'a_payer_livraison', 'preparee'].includes(c.statut)
  );

  return (
    <div className="min-h-screen pb-8">
      <EnTete titre="Espace grossiste" sousTitre={moi?.nom} retourHref="/" />
      <main className="max-w-lg mx-auto px-4 py-4 space-y-4">
        {!pret || maintenant === 0 ? (
          <p className="text-sm">Chargement…</p>
        ) : (
          <>
            <nav aria-label="Raccourcis" className="grid grid-cols-2 gap-2">
              <LienBouton href="/grossiste/produits" variante="secondaire">
                Mes produits
              </LienBouton>
              <LienBouton href="/grossiste/remise" variante="secondaire" className="text-center">
                Remise au coursier
              </LienBouton>
            </nav>

            <section className="space-y-2">
              <h2 className="text-base font-bold">Devis à traiter ({aTraiter.length})</h2>
              {aTraiter.length === 0 ? (
                <p className="text-sm text-slate-600">
                  Aucune demande à traiter. Vous avez {DELAI_REPONSE_DEVIS_H} h pour
                  répondre à chaque demande.
                </p>
              ) : null}
              {aTraiter.map((d, rang) => (
                <Carte key={d.id} className="space-y-2">
                  <p className="font-bold leading-snug">{d.produitNom}</p>
                  <p className="text-sm">
                    {quantiteAvecUnite(d.quantite, d.unite)} · {d.commune} · pour le{' '}
                    {formatDate(d.dateSouhaitee)}
                  </p>
                  <p className="text-sm font-semibold text-amber-800">
                    Il reste {formatTempsRestant(d.expireLe, maintenant)}
                  </p>
                  <LienBouton
                    href={`/grossiste/devis?id=${d.id}`}
                    variante={rang === 0 ? 'primaire' : 'secondaire'}
                  >
                    Répondre
                  </LienBouton>
                </Carte>
              ))}
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold">Commandes à préparer ({aPreparer.length})</h2>
              {aPreparer.length === 0 ? (
                <p className="text-sm text-slate-600">Aucune commande à préparer.</p>
              ) : null}
              {aPreparer.map((c) => (
                <Carte key={c.id} className="space-y-1 text-sm">
                  <p className="font-bold">{c.produitNom}</p>
                  <p>
                    {quantiteAvecUnite(c.quantite, c.unite)} · {c.commune}
                  </p>
                  <p className="text-slate-600">{LIBELLES_STATUT[c.statut]}</p>
                  <LienBouton
                    href={`/grossiste/remise?id=${c.id}`}
                    variante="secondaire"
                  >
                    {c.statut === 'preparee' ? 'Remettre au coursier' : 'Préparer'}
                  </LienBouton>
                </Carte>
              ))}
            </section>

            {mesOffres.length > 0 ? (
              <section className="space-y-2">
                <h2 className="text-base font-bold">Offres envoyées</h2>
                {[...mesOffres].reverse().map((o) => {
                  const demande = etat.demandesDevis.find((d) => d.id === o.demandeId);
                  if (!demande) return null;
                  const commande = etat.commandes.find((c) => c.id === demande.commandeId);
                  const suite = commande
                    ? commande.offreId === o.id
                      ? 'Offre choisie'
                      : 'Offre non retenue'
                    : estExpiree(demande, maintenant)
                      ? 'Demande expirée'
                      : 'En attente de l’acheteur';
                  return (
                    <Carte key={o.id} className="space-y-1 text-sm">
                      <p className="font-bold">{demande.produitNom}</p>
                      <p>
                        {quantiteAvecUnite(demande.quantite, demande.unite)} ·{' '}
                        <Prix montant={o.prixTotal} className="font-semibold" />
                      </p>
                      <p className="text-slate-600">{suite}</p>
                    </Carte>
                  );
                })}
              </section>
            ) : null}
          </>
        )}
      </main>
    </div>
  );
}
