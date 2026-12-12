// Démo guidée · rappel des 6 étapes du parcours de démo (cahier technique, section 4)
import Link from 'next/link';
import { Carte } from '@/components/Carte';
import { EnTete } from '@/components/EnTete';
import { LienBouton } from '@/components/Bouton';
import { LIBELLES_ROLE } from '@/lib/roles';
import type { RoleDemo } from '@/lib/types';

interface Etape {
  role: RoleDemo;
  texte: string;
  href: string;
  /** Deuxième rôle de l'étape 6 (admin). */
  suite?: { role: RoleDemo; texte: string; href: string };
}

const ETAPES: Etape[] = [
  {
    role: 'boutiquier',
    texte: 'Catalogue → Riz brisé 50 kg → 12 sacs → « Demander un devis ».',
    href: '/catalogue',
  },
  {
    role: 'grossiste',
    texte: 'Répondre au devis avec un prix et un délai.',
    href: '/grossiste',
  },
  {
    role: 'boutiquier',
    texte: 'Catalogue → « offre reçue » → choisir l’offre → payer avec Orange Money → noter le code de remise.',
    href: '/catalogue',
  },
  {
    role: 'grossiste',
    texte: 'Commande prête → « Scanner le QR du coursier ».',
    href: '/grossiste',
  },
  {
    role: 'transporteur',
    texte: 'Accepter la mission → « Je pars » → scanner le QR de l’acheteur.',
    href: '/transporteur',
  },
  {
    role: 'boutiquier',
    texte: 'La commande est livrée.',
    href: '/catalogue',
    suite: {
      role: 'admin',
      texte: 'Commande clôturée, versements du vendeur et du transporteur.',
      href: '/admin/commandes',
    },
  },
];

function LienRole({ role, href }: { role: RoleDemo; href: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center min-h-[48px] text-sm font-semibold text-emerald-700 underline"
    >
      Ouvrir en {LIBELLES_ROLE[role]}
    </Link>
  );
}

export default function DemoGuidee() {
  return (
    <div className="min-h-screen pb-8">
      <EnTete titre="Démo guidée" retourHref="/" />
      <main className="max-w-lg mx-auto px-4 py-4 space-y-3">
        <p className="text-sm text-slate-600">
          Le parcours complet en 6 étapes, environ 5 minutes. Le rôle change tout
          seul quand vous ouvrez une étape.
        </p>
        <ol className="space-y-2">
          {ETAPES.map((etape, i) => (
            <li key={i}>
              <Carte className="py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Étape {i + 1} · {LIBELLES_ROLE[etape.role]}
                </p>
                <p className="text-sm mt-1">{etape.texte}</p>
                <LienRole role={etape.role} href={etape.href} />
                {etape.suite ? (
                  <>
                    <p className="text-sm mt-1">
                      <span className="font-semibold">{LIBELLES_ROLE[etape.suite.role]} :</span>{' '}
                      {etape.suite.texte}
                    </p>
                    <LienRole role={etape.suite.role} href={etape.suite.href} />
                  </>
                ) : null}
              </Carte>
            </li>
          ))}
        </ol>
        <p className="text-xs text-slate-500">
          Démo : tout est simulé. Pour recommencer, touchez « Réinitialiser la
          démo » dans le bandeau.
        </p>
        <LienBouton href="/catalogue">Commencer l’étape 1</LienBouton>
      </main>
    </div>
  );
}
