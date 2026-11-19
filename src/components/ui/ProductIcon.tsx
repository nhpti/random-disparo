import { Briefcase, Building2, Landmark, UsersRound } from 'lucide-react';
import type { ProdutoKey } from '../../types';

interface ProductIconProps {
  produto: ProdutoKey | string;
  className?: string;
}

export function ProductIcon({ produto, className = 'w-5 h-5' }: ProductIconProps) {
  switch (produto) {
    case 'fgts':
    case 'clt':
    case 'garantia-veicular':
      return <Briefcase className={className} />;
    case 'inss':
      return <Landmark className={className} />;
    case 'bolsa':
      return <Building2 className={className} />;
    case 'bolsa-familia':
      return <UsersRound className={className} />;
    default:
      return <Briefcase className={className} />;
  }
}
