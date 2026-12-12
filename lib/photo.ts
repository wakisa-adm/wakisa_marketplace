const LARGEUR_MAX_PX = 800;
const QUALITE_JPEG = 0.7;

/** Réduit une photo avant l'aperçu, pour ne pas alourdir un petit téléphone. */
export async function reduirePhoto(fichier: File): Promise<string> {
  const source = URL.createObjectURL(fichier);
  try {
    const image = new Image();
    image.src = source;
    await image.decode();
    const echelle = Math.min(1, LARGEUR_MAX_PX / image.naturalWidth);
    const toile = document.createElement('canvas');
    toile.width = Math.round(image.naturalWidth * echelle);
    toile.height = Math.round(image.naturalHeight * echelle);
    const contexte = toile.getContext('2d');
    if (!contexte) throw new Error('Canvas indisponible');
    contexte.drawImage(image, 0, 0, toile.width, toile.height);
    return toile.toDataURL('image/jpeg', QUALITE_JPEG);
  } finally {
    URL.revokeObjectURL(source);
  }
}
