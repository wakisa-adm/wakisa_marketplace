import { formatPrix } from '@/lib/format';
import { MONNAIE, type MonnaieSupportee } from '@/lib/reglages';

interface PrixProps {
  montant: number;
  monnaie?: MonnaieSupportee;
  prefixe?: string;
  suffixe?: string;
  className?: string;
}

export function Prix({
  montant,
  monnaie = MONNAIE,
  prefixe = '',
  suffixe = '',
  className = 'text-lg font-bold text-slate-900',
}: PrixProps) {
  return (
    <span className={className}>
      {prefixe}
      {/* Un prix ne se coupe jamais en deux lignes (« 130 000 / GNF »). */}
      <span className="whitespace-nowrap">{formatPrix(montant, monnaie)}</span>
      {suffixe}
    </span>
  );
}
