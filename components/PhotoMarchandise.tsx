'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import { Bouton } from '@/components/Bouton';
import { useEtatDemo } from '@/components/EtatDemoProvider';
import { reduirePhoto } from '@/lib/photo';

/** Photo facultative prise à la remise. Gardée en mémoire, jamais envoyée. */
export function PhotoMarchandise({ commandeId }: { commandeId: string }) {
  const { photosRemise, definirPhotoRemise } = useEtatDemo();
  const champ = useRef<HTMLInputElement>(null);
  const [erreur, setErreur] = useState(false);
  const photo = photosRemise[commandeId];

  async function choisir(e: ChangeEvent<HTMLInputElement>) {
    const fichier = e.target.files?.[0];
    e.target.value = '';
    if (!fichier) return;
    setErreur(false);
    try {
      definirPhotoRemise(commandeId, await reduirePhoto(fichier));
    } catch {
      setErreur(true);
    }
  }

  return (
    <div className="space-y-2">
      <input
        ref={champ}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={choisir}
        className="hidden"
      />
      {photo ? (
        <img
          src={photo}
          alt="Photo de la marchandise"
          className="w-full max-h-48 rounded-lg object-contain bg-slate-200"
        />
      ) : null}
      <Bouton variante="secondaire" onClick={() => champ.current?.click()}>
        {photo ? 'Reprendre la photo' : 'Photographier la marchandise'}
      </Bouton>
      {erreur ? (
        <p role="alert" className="text-sm text-red-700">
          Photo illisible. Essayez encore.
        </p>
      ) : null}
      <p className="text-xs text-slate-500">
        Facultatif. Démo : la photo reste sur ce téléphone, elle n’est pas envoyée.
      </p>
    </div>
  );
}
