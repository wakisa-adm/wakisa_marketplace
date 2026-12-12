// Écran 32 · Admin · versements
'use client';

import { AdminCadre } from '@/components/AdminCadre';
import { Carte } from '@/components/Carte';
import { useEtatDemo } from '@/components/EtatDemoProvider';
import { TableauAdmin } from '@/components/TableauAdmin';
import { versementsDuMois, type LigneVersement } from '@/lib/admin';
import { formatDateHeure, formatPrix } from '@/lib/format';
import { COMMISSION_GROS, NOM_PLATEFORME } from '@/lib/reglages';

const TAUX = String(Math.round(COMMISSION_GROS * 1000) / 10).replace('.', ',');

function Contenu() {
  const { etat } = useEtatDemo();
  const maintenant = new Date();
  const v = versementsDuMois(etat, maintenant);
  const mois = maintenant.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  const montant = (l: LigneVersement) => (l.montant === null ? 'Sur devis' : formatPrix(l.montant));

  return (
    <>
      <h2 className="text-base font-bold">Mois de {mois}</h2>
      <div className="grid gap-2 md:grid-cols-3">
        {[
          { titre: `Commissions ${NOM_PLATEFORME} (${TAUX} %)`, valeur: v.commissions },
          { titre: 'Versé aux vendeurs', valeur: v.totalVendeurs },
          { titre: 'Versé aux transporteurs', valeur: v.totalTransporteurs },
        ].map((t) => (
          <Carte key={t.titre}>
            <p className="text-sm text-slate-600">{t.titre}</p>
            <p className="text-xl font-bold text-emerald-800">{formatPrix(t.valeur)}</p>
          </Carte>
        ))}
      </div>

      <h2 className="text-base font-bold pt-2">Vendeurs ({v.vendeurs.length})</h2>
      <TableauAdmin<LigneVersement>
        lignes={v.vendeurs}
        cle={(l) => `v-${l.id}`}
        vide="Aucun versement vendeur ce mois-ci."
        colonnes={[
          { titre: 'Date', rendu: (l) => <span className="whitespace-nowrap">{formatDateHeure(l.date)}</span> },
          { titre: 'Vendeur', rendu: (l) => l.beneficiaire },
          { titre: 'Commande', rendu: (l) => l.produit },
          { titre: 'Commission', droite: true, rendu: (l) => formatPrix(l.commission) },
          { titre: 'Versé', droite: true, rendu: montant },
        ]}
      />

      <h2 className="text-base font-bold pt-2">Transporteurs ({v.transporteurs.length})</h2>
      <TableauAdmin<LigneVersement>
        lignes={v.transporteurs}
        cle={(l) => `t-${l.id}`}
        vide="Aucun versement transporteur ce mois-ci."
        colonnes={[
          { titre: 'Date', rendu: (l) => <span className="whitespace-nowrap">{formatDateHeure(l.date)}</span> },
          { titre: 'Transporteur', rendu: (l) => l.beneficiaire },
          { titre: 'Commande', rendu: (l) => l.produit },
          { titre: 'Versé', droite: true, rendu: montant },
        ]}
      />

      <h2 className="text-base font-bold pt-2">Versements en échec (0)</h2>
      <p className="text-sm text-slate-600">Aucun versement en échec.</p>
    </>
  );
}

export default function AdminVersements() {
  return (
    <AdminCadre titre="Versements">
      <Contenu />
    </AdminCadre>
  );
}
