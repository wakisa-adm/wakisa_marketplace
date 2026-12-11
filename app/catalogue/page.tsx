// Espace boutiquier · catalogue (écran 1, à construire à l'étape 3)
import { Carte } from '@/components/Carte';
import { EnTete } from '@/components/EnTete';

export default function Catalogue() {
  return (
    <div className="min-h-screen">
      <EnTete titre="Catalogue gros" retourHref="/" />
      <main className="max-w-lg mx-auto px-4 py-4">
        <Carte>
          <p className="text-sm text-slate-600">À venir.</p>
        </Carte>
      </main>
    </div>
  );
}
