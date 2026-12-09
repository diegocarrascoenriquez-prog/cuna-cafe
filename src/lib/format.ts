import { CURRENCY } from '../config';

export function formatCantidad(n: number): string {
  return n.toLocaleString('es-BO', { maximumFractionDigits: 2 });
}

export function formatMonto(n: number): string {
  return `${CURRENCY} ${n.toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
