// Écran 4 · Choix du profil
import Link from 'next/link';
import { Carte } from '@/components/Carte';
import { EnTete } from '@/components/EnTete';

const PROFILS = [
  {
    role: 'boutiquier',
    titre: 'Boutiquier',
    texte: 'J’achète en gros pour ma boutique.',
  },
  {
    role: 'grossiste',
    titre: 'Grossiste',
    texte: 'Je vends mes sacs et cartons.',
  },
  {
    role: 'transporteur',
    titre: 'Transporteur',
    texte: 'Je livre les commandes (moto, tricycle…).',
  },
];

const BIENTOT = ['Producteur', 'Importateur'];

export default function ChoixProfil() {
  return (
    <div className="min-h-screen pb-8">
      <EnTete titre="Qui êtes-vous ?" retourHref="/" />
      <main className="max-w-lg mx-auto px-4 py-4 space-y-3">
        {PROFILS.map((p) => (
          <Link
            key={p.role}
            href={`/connexion?role=${p.role}`}
            className="block min-h-[48px]"
          >
            <Carte className="hover:border-emerald-500 active:bg-emerald-50">
              <p className="text-lg font-bold text-slate-900">{p.titre}</p>
              <p className="text-sm text-slate-600 mt-0.5">{p.texte}</p>
            </Carte>
          </Link>
        ))}

        {BIENTOT.map((titre) => (
          <div key={titre} aria-disabled="true">
            <Carte className="bg-slate-100 opacity-60">
              <p className="text-lg font-bold text-slate-500">{titre}</p>
              <p className="text-sm text-slate-500 mt-0.5">
                Bientôt disponible
              </p>
            </Carte>
          </div>
        ))}
      </main>
    </div>
  );
}
