// Écran 31 · Admin · commandes
'use client';

import { useState } from 'react';
import { AdminCadre } from '@/components/AdminCadre';
import { useEtatDemo } from '@/components/EtatDemoProvider';
import { TableauAdmin } from '@/components/TableauAdmin';
import { BadgeStatut } from '@/components/BadgeStatut';
import { LIBELLES_STATUT, libelleLigne } from '@/lib/commande';
import { formatDateHeure, formatPrix } from '@/lib/format';
import type { Commande, StatutCommande } from '@/lib/types';

function Contenu() {
  const { etat } = useEtatDemo();
  const [filtre, setFiltre] = useState<StatutCommande | 'tous'>('tous');
  const statuts = Object.keys(LIBELLES_STATUT) as StatutCommande[];
  const lignes = etat.commandes
    .filter((c) => filtre === 'tous' || c.statut === filtre)
    .sort((a, b) => b.creeLe.localeCompare(a.creeLe));
  const nbStatut = (s: StatutCommande) => etat.commandes.filter((c) => c.statut === s).length;

  return (
    <>
      <label className="block text-sm font-semibold md:max-w-sm">
        Filtrer par statut
        <select
          value={filtre}
          onChange={(e) => setFiltre(e.target.value as StatutCommande | 'tous')}
          className="mt-1 w-full min-h-[48px] rounded-lg border border-slate-300 bg-white px-3 text-base font-normal"
        >
          <option value="tous">Tous les statuts ({etat.commandes.length})</option>
          {statuts.map((s) => (
            <option key={s} value={s}>
              {LIBELLES_STATUT[s]} ({nbStatut(s)})
            </option>
          ))}
        </select>
      </label>
      <TableauAdmin<Commande>
        lignes={lignes}
        cle={(c) => c.id}
        vide="Aucune commande avec ce statut."
        colonnes={[
          { titre: 'Date', rendu: (c) => <span className="whitespace-nowrap">{formatDateHeure(c.creeLe)}</span> },
          {
            titre: 'Produit',
            rendu: (c) => (
              <span className="block">
                {c.lignes.map((l) => (
                  <span key={l.produitId} className="block">
                    {libelleLigne(l)}
                  </span>
                ))}
              </span>
            ),
          },
          {
            titre: 'Vendeur',
            rendu: (c) => etat.grossistes.find((v) => v.id === c.vendeurId)?.nom ?? c.vendeurId,
          },
          {
            titre: 'Acheteur',
            rendu: (c) =>
              `${etat.boutiquiers.find((b) => b.id === c.boutiquierId)?.nom ?? '?'} · ${c.commune}`,
          },
          {
            titre: 'Total',
            droite: true,
            rendu: (c) => (
              <>
                {formatPrix(c.total)}
                {c.livraisonAConvenir ? (
                  <span className="block text-xs text-amber-800">livraison sur devis</span>
                ) : null}
              </>
            ),
          },
          {
            titre: 'Statut',
            rendu: (c) => <BadgeStatut statut={c.statut} />,
          },
        ]}
      />
    </>
  );
}

export default function AdminCommandes() {
  return (
    <AdminCadre titre="Commandes">
      <Contenu />
    </AdminCadre>
  );
}
