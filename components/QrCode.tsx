'use client';

import { useEffect, useState } from 'react';

interface QrCodeProps {
  valeur: string;
  className?: string;
}

/** QR code en SVG, généré dans le navigateur (bibliothèque chargée en différé). */
export function QrCode({ valeur, className = 'w-40 h-40' }: QrCodeProps) {
  const [svg, setSvg] = useState('');

  useEffect(() => {
    let actif = true;
    import('qrcode').then((QR) =>
      QR.toString(valeur, { type: 'svg', margin: 1 }).then((s) => {
        if (actif) setSvg(s);
      })
    );
    return () => {
      actif = false;
    };
  }, [valeur]);

  return (
    <div
      role="img"
      aria-label="QR code du code de remise"
      className={`${className} bg-white [&>svg]:w-full [&>svg]:h-full`}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
