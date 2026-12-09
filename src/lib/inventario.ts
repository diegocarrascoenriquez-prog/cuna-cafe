import type { Ingrediente } from '../types';

export function isStockBajo(i: Ingrediente): boolean {
  return i.stock <= i.stock_minimo;
}
