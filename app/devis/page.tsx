// Demande de devis (écran 3) : page provisoire, à construire à l'étape 5
import { Carte } from '@/components/Carte';
import { EnTete } from '@/components/EnTete';

export default function Devis() {
  return (
    <div className="min-h-screen">
      <EnTete titre="Demande de devis" retourHref="/catalogue" retourLibelle="Catalogue" />
      <main className="max-w-lg mx-auto px-4 py-4">
        <Carte>
          <p className="text-sm text-slate-600">À venir (étape 5).</p>
        </Carte>
      </main>
    </div>
  );
}
