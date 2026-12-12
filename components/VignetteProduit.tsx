import type { Produit } from '@/lib/types';

const COULEURS: Record<Produit['categorie'], string> = {
  riz: 'bg-amber-200 text-amber-900',
  sucre: 'bg-sky-200 text-sky-900',
  huile: 'bg-yellow-200 text-yellow-900',
  farine: 'bg-stone-200 text-stone-800',
  oignons: 'bg-rose-200 text-rose-900',
  lait: 'bg-indigo-200 text-indigo-900',
  tomate: 'bg-red-200 text-red-900',
};

interface VignetteProduitProps {
  produit: Produit;
  className?: string;
}

/**
 * Photo du produit si `produit.image` est rempli (chemin WebP dans public/),
 * sinon vignette en couleur avec l'initiale.
 */
export function VignetteProduit({
  produit,
  className = 'w-16 h-16',
}: VignetteProduitProps) {
  if (produit.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={produit.image}
        alt={produit.nom}
        loading="lazy"
        width={64}
        height={64}
        className={`${className} rounded-lg object-cover shrink-0`}
      />
    );
  }
  return (
    <div
      aria-hidden="true"
      className={`${className} ${COULEURS[produit.categorie]} rounded-lg shrink-0 flex items-center justify-center text-2xl font-bold`}
    >
      {produit.nom.charAt(0).toUpperCase()}
    </div>
  );
}
