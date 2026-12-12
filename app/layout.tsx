import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { BandeauDemo } from '@/components/BandeauDemo';
import { EtatDemoProvider } from '@/components/EtatDemoProvider';
import { NOM_PLATEFORME } from '@/lib/reglages';
import './globals.css';

export const metadata: Metadata = {
  title: `${NOM_PLATEFORME} — Prototype démo gros (Conakry)`,
  description: `Prototype de démonstration ${NOM_PLATEFORME} : marketplace de gros entre grossistes et boutiquiers à Conakry.`,
  // Fausses données sous le nom de la plateforme : jamais dans les moteurs de recherche.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body className="min-h-screen bg-slate-50 text-slate-900">
        <EtatDemoProvider>
          <BandeauDemo />
          {children}
        </EtatDemoProvider>
      </body>
    </html>
  );
}
