// Espace grossiste (écran 9, à construire à l'étape 5)
import { Carte } from '@/components/Carte';
import { EnTete } from '@/components/EnTete';

export default function EspaceGrossiste() {
  return (
    <div className="min-h-screen">
      <EnTete titre="Espace grossiste" retourHref="/" />
      <main className="max-w-lg mx-auto px-4 py-4">
        <Carte>
          <p className="text-sm text-slate-600">À venir.</p>
        </Carte>
      </main>
    </div>
  );
}
