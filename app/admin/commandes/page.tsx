// Admin · commandes (écran 31, à construire à l'étape 7)
import { Carte } from '@/components/Carte';
import { EnTete } from '@/components/EnTete';

export default function AdminCommandes() {
  return (
    <div className="min-h-screen">
      <EnTete titre="Admin · commandes" retourHref="/" />
      <main className="max-w-lg mx-auto px-4 py-4">
        <Carte>
          <p className="text-sm text-slate-600">À venir.</p>
        </Carte>
      </main>
    </div>
  );
}
