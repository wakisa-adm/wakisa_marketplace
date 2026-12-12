// Écran 17 · Accueil visiteur
import { Carte } from '@/components/Carte';
import { EnTete } from '@/components/EnTete';
import { LienBouton } from '@/components/Bouton';
import Link from 'next/link';
import { NOM_PLATEFORME } from '@/lib/reglages';

const RAISONS = [
  {
    titre: 'Vendeurs vérifiés',
    texte: 'Nous contrôlons chaque grossiste avant qu’il vende.',
  },
  {
    titre: 'Livraison à tarif fixe',
    texte: 'Le prix de la course est connu avant de commander.',
  },
  {
    titre: 'Argent libéré à la remise',
    texte: 'Le vendeur est payé quand vous avez vérifié et donné votre code.',
  },
];

export default function AccueilVisiteur() {
  return (
    <div className="min-h-screen pb-8">
      <EnTete />
      <main className="max-w-lg mx-auto px-4 py-5 space-y-4">
        <section>
          <h1 className="text-2xl font-bold leading-tight text-slate-900">
            Achetez en gros auprès de grossistes vérifiés de Madina.
          </h1>
          <p className="text-sm text-slate-600 mt-2">
            {NOM_PLATEFORME} livre vos sacs et cartons dans votre quartier, à
            Conakry.
          </p>
        </section>

        <section aria-label="Pourquoi nous faire confiance" className="space-y-2">
          {RAISONS.map((raison) => (
            <Carte key={raison.titre} className="py-3">
              <p className="font-semibold text-emerald-900">{raison.titre}</p>
              <p className="text-sm text-slate-600 mt-0.5">{raison.texte}</p>
            </Carte>
          ))}
          <Link
            href="/argent-protege"
            className="block text-sm font-medium text-emerald-700 underline py-2"
          >
            Comment mon argent est protégé
          </Link>
        </section>

        <div className="space-y-2 pt-1">
          <LienBouton href="/catalogue">Voir le catalogue</LienBouton>
          <LienBouton href="/profil" variante="secondaire">
            Se connecter
          </LienBouton>
        </div>

        <Link
          href="/demo-guidee"
          className="block text-center text-xs text-slate-500 underline py-3"
        >
          Démo guidée
        </Link>
      </main>
    </div>
  );
}
