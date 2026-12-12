// Écran 18 · Argent protégé
import { Carte } from '@/components/Carte';
import { EnTete } from '@/components/EnTete';
import { LienBouton } from '@/components/Bouton';
import {
  DELAI_LITIGE_H,
  DELAI_VERSEMENT_VENDEUR_H,
  REGLE_PAIEMENT_VENDEUR,
} from '@/lib/reglages';

const ETAPES = [
  {
    titre: 'Je commande',
    texte: 'Je choisis mes produits et je paie. L’argent est gardé en sécurité.',
  },
  {
    titre: 'Le vendeur prépare',
    texte: 'Le grossiste prépare la commande. Un coursier la livre.',
  },
  {
    titre: 'Je vérifie et je donne mon code',
    texte: `Je regarde la marchandise. Si je refuse, la décision est prise sous ${DELAI_LITIGE_H} h.`,
  },
  {
    titre: 'Le vendeur est payé',
    texte:
      REGLE_PAIEMENT_VENDEUR === 'au_code_remise'
        ? `Dès que j’ai donné mon code, versement sous ${DELAI_VERSEMENT_VENDEUR_H} h.`
        : 'Le vendeur est payé dès que le coursier a pris la marchandise.',
  },
];

export default function ArgentProtege() {
  return (
    <div className="min-h-screen pb-8">
      <EnTete titre="Argent protégé" retourHref="/" />
      <main className="max-w-lg mx-auto px-4 py-4 space-y-3">
        <ol className="space-y-2">
          {ETAPES.map((etape, i) => (
            <li key={etape.titre}>
              <Carte className="flex gap-3">
                <span className="shrink-0 w-8 h-8 rounded-full bg-emerald-700 text-white font-bold flex items-center justify-center">
                  {i + 1}
                </span>
                <div>
                  <p className="font-semibold text-slate-900">{etape.titre}</p>
                  <p className="text-sm text-slate-600 mt-0.5">{etape.texte}</p>
                </div>
              </Carte>
            </li>
          ))}
        </ol>
        <p className="text-xs text-slate-500">
          Démo : aucun argent réel n’est utilisé.
        </p>
        <LienBouton href="/profil">Se connecter</LienBouton>
      </main>
    </div>
  );
}
