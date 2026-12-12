// Mes commandes · toutes les commandes du boutiquier, la plus récente en haut
'use client';

import Link from 'next/link';
import { BadgeStatut } from '@/components/BadgeStatut';
import { LienBouton } from '@/components/Bouton';
import { Carte } from '@/components/Carte';
import { EnTete } from '@/components/EnTete';
import { useEtatDemo } from '@/components/EtatDemoProvider';
import { titreCommande } from '@/lib/commande';
import { formatDateHeure, formatPrix } from '@/lib/format';

function Contenu() {
  const { etat, pret } = useEtatDemo();
  if (!pret) return <p className="text-sm">Chargement…</p>;

  const commandes = etat.commandes
    .filter((c) => c.boutiquierId === etat.boutiquiers[0]?.id)
    .sort((a, b) => b.creeLe.localeCompare(a.creeLe));

  if (commandes.length === 0) {
    return (
      <div className="space-y-3">
        <Carte>
          <p className="text-sm">Aucune commande pour l’instant.</p>
        </Carte>
        <LienBouton href="/catalogue">Voir le catalogue</LienBouton>
      </div>
    );
  }

  return (
    <ul className="space-y-2">
      {commandes.map((c) => (
        <li key={c.id}>
          <Link
            href={`/${c.statut === 'creee' ? 'paiement' : 'suivi'}?id=${c.id}`}
            className="block"
          >
            <Carte className="space-y-1 text-sm active:bg-slate-50">
              <div className="flex justify-between gap-2">
                <span className="font-bold min-w-0">{titreCommande(c)}</span>
                <span className="shrink-0 font-semibold">{formatPrix(c.total)}</span>
              </div>
              <p className="text-xs text-slate-600">
                {etat.grossistes.find((v) => v.id === c.vendeurId)?.nom} ·{' '}
                {formatDateHeure(c.creeLe)}
                {c.lignes.length > 1 ? ` · ${c.lignes.length} produits` : ''}
              </p>
              <div className="flex justify-between items-center">
                <BadgeStatut statut={c.statut} />
                <span className="text-sm font-semibold text-emerald-700">
                  {c.statut === 'creee' ? 'Payer →' : 'Voir →'}
                </span>
              </div>
            </Carte>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function MesCommandes() {
  return (
    <div className="min-h-screen pb-8">
      <EnTete titre="Mes commandes" retourHref="/catalogue" retourLibelle="Catalogue" />
      <main className="max-w-lg mx-auto px-4 py-4">
        <Contenu />
      </main>
    </div>
  );
}
