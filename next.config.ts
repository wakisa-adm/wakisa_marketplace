import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  // Chaque page devient dossier/index.html : fonctionne sur tout hébergeur statique.
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
