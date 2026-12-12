// Écran 15 · Admin · litiges
'use client';

import { AdminCadre } from '@/components/AdminCadre';
import { Bouton } from '@/components/Bouton';
import { Carte } from '@/components/Carte';
import { useEtatDemo } from '@/components/EtatDemoProvider';
import { LIBELLES_DECISION, decisionsPossibles } from '@/lib/admin';
import { quantiteAvecUnite } from '@/lib/catalogue';
import { formatDateHeure, formatPrix } from '@/lib/format';
import { DELAI_LITIGE_H } from '@/lib/reglages';
import type { Commande } from '@/lib/types';

function Entete({ commande }: { commande: Commande }) {
  const { etat } = useEtatDemo();
  return (
    <div>
      <p className="font-bold text-base">
        {quantiteAvecUnite(commande.quantite, commande.unite)} · {commande.produitNom}
      </p>
      <p className="text-slate-600">
        {etat.grossistes.find((v) => v.id === commande.vendeurId)?.nom} →{' '}
        {etat.boutiquiers.find((b) => b.id === commande.boutiquierId)?.nom} ·{' '}
        {formatPrix(commande.total)}
      </p>
    </div>
  );
}

function Contenu() {
  const { etat, trancherLitige } = useEtatDemo();
  const ouverts = etat.commandes.filter((c) => c.statut === 'litige' && c.litige);
  const tranches = etat.commandes.filter((c) => c.litige?.decision);

  return (
    <>
      <h2 className="text-base font-bold">Litiges ouverts ({ouverts.length})</h2>
      {ouverts.length === 0 ? (
        <p className="text-sm text-slate-600">Aucun litige ouvert.</p>
      ) : null}
      <div className="grid gap-3 md:grid-cols-2">
        {ouverts.map((c) => {
          const litige = c.litige!;
          const limite = new Date(Date.parse(litige.ouvertLe) + DELAI_LITIGE_H * 3_600_000);
          return (
            <Carte key={c.id} className="space-y-2 text-sm">
              <Entete commande={c} />
              <p>
                <span className="font-semibold">Motif :</span> {litige.motif}
              </p>
              <div className="h-20 rounded-lg bg-slate-200 flex items-center justify-center text-slate-600">
                Photo de l’acheteur (démo)
              </div>
              <p>
                <span className="font-semibold">Code de remise :</span> {c.codeRemise.code}{' '}
                (non donné)
              </p>
              <p className="text-slate-600">
                Ouvert le {formatDateHeure(litige.ouvertLe)} · décision avant le{' '}
                {formatDateHeure(limite.toISOString())}
              </p>
              <p className="text-slate-600">
                {c.paiement?.mode === 'livraison'
                  ? 'Paiement à la livraison : l’acheteur n’a rien payé.'
                  : 'L’acheteur a payé en mobile money (démo).'}{' '}
                La course reste payée au transporteur.
              </p>
              <div className="grid grid-cols-2 gap-2">
                {decisionsPossibles(c).map((d, i) => (
                  <Bouton
                    key={d.decision}
                    variante={i === 0 ? 'secondaire' : 'primaire'}
                    onClick={() => trancherLitige(c.id, d.decision)}
                  >
                    {d.libelle}
                  </Bouton>
                ))}
              </div>
            </Carte>
          );
        })}
      </div>

      {tranches.length > 0 ? (
        <>
          <h2 className="text-base font-bold pt-2">Litiges tranchés</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {tranches.map((c) => (
              <Carte key={c.id} className="space-y-1 text-sm">
                <Entete commande={c} />
                <p>Motif : {c.litige!.motif}</p>
                <p className="font-semibold text-emerald-800">
                  Décision : {LIBELLES_DECISION[c.litige!.decision!]} · commande clôturée
                </p>
              </Carte>
            ))}
          </div>
        </>
      ) : null}
    </>
  );
}

export default function AdminLitiges() {
  return (
    <AdminCadre titre="Litiges">
      <Contenu />
    </AdminCadre>
  );
}
