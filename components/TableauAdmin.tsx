import type { ReactNode } from 'react';

export interface Colonne<T> {
  titre: string;
  rendu: (ligne: T) => ReactNode;
  droite?: boolean;
}

/** Cartes sur mobile, tableau sur ordinateur. */
export function TableauAdmin<T>({
  colonnes,
  lignes,
  cle,
  vide,
}: {
  colonnes: Colonne<T>[];
  lignes: T[];
  cle: (ligne: T) => string;
  vide: string;
}) {
  if (lignes.length === 0) return <p className="text-sm text-slate-600">{vide}</p>;
  return (
    <>
      <ul className="space-y-2 md:hidden">
        {lignes.map((l) => (
          <li key={cle(l)} className="bg-white border border-slate-200 rounded-xl p-3 text-sm">
            <dl className="space-y-0.5">
              {colonnes.map((c) => (
                <div key={c.titre} className="flex justify-between gap-3">
                  <dt className="text-slate-600 shrink-0">{c.titre}</dt>
                  <dd className="text-right font-medium">{c.rendu(l)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      <div className="hidden md:block bg-white border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-left">
            <tr>
              {colonnes.map((c) => (
                <th
                  key={c.titre}
                  scope="col"
                  className={`px-3 py-2 font-semibold ${c.droite ? 'text-right' : ''}`}
                >
                  {c.titre}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lignes.map((l) => (
              <tr key={cle(l)} className="border-t border-slate-200">
                {colonnes.map((c) => (
                  <td
                    key={c.titre}
                    className={`px-3 py-2 ${c.droite ? 'text-right whitespace-nowrap' : ''}`}
                  >
                    {c.rendu(l)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
