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
      {formatPrix(montant, monnaie)}
      {suffixe}
    </span>
  );
}
