// Écran 14 · Admin · vendeurs
'use client';

import { AdminCadre } from '@/components/AdminCadre';
import { Bouton } from '@/components/Bouton';
import { Carte } from '@/components/Carte';
import { useEtatDemo } from '@/components/EtatDemoProvider';
import { formatDateHeure } from '@/lib/format';

function Contenu() {
  const { etat, deciderDossier } = useEtatDemo();
  const enAttente = etat.dossiersVerification.filter((d) => d.statut === 'en_attente');

  return (
    <>
      <h2 className="text-base font-bold">
        Dossiers à vérifier ({enAttente.length} en attente)
      </h2>
      <div className="grid gap-3 md:grid-cols-2">
        {etat.dossiersVerification.map((d) => (
          <Carte key={d.id} className="space-y-2 text-sm">
            <div>
              <p className="font-bold text-base">{d.nomEntreprise}</p>
              <p className="text-slate-600">
                {d.responsable} · {d.quartier}, {d.commune}
              </p>
              <p className="text-slate-600">
                {d.telephone} · déposé le {formatDateHeure(d.dateSoumission)}
              </p>
            </div>
            <ul className="space-y-1">
              <li>Pièce : {d.pieceIdentite}</li>
              <li>Dépôt : {d.photoDepot}</li>
              <li>Mobile money : {d.mobileMoney}</li>
            </ul>
            {d.statut === 'en_attente' ? (
              <div className="grid grid-cols-2 gap-2">
                <Bouton onClick={() => deciderDossier(d.id, 'valide')}>Valider</Bouton>
                <Bouton variante="secondaire" onClick={() => deciderDossier(d.id, 'refuse')}>
                  Refuser
                </Bouton>
              </div>
            ) : (
              <p
                className={`font-bold ${d.statut === 'valide' ? 'text-emerald-800' : 'text-red-700'}`}
              >
                {d.statut === 'valide' ? '✓ Dossier validé' : 'Dossier refusé'}
              </p>
            )}
          </Carte>
        ))}
      </div>
    </>
  );
}

export default function AdminVendeurs() {
  return (
    <AdminCadre titre="Vendeurs">
      <Contenu />
    </AdminCadre>
  );
}
