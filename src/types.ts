export type Rol = 'dueno' | 'cajero';

export interface Profile {
  id: string;
  nombre: string;
  rol: Rol;
  activo: boolean;
  created_at: string;
}

export type Unidad = 'g' | 'kg' | 'ml' | 'l' | 'unidad';

export interface Ingrediente {
  id: string;
  nombre: string;
  unidad: Unidad;
  stock: number;
  stock_minimo: number;
  activo: boolean;
  created_at: string;
  updated_at: string;
}

export const UNIDADES: { value: Unidad; label: string }[] = [
  { value: 'g', label: 'Gramos (g)' },
  { value: 'kg', label: 'Kilos (kg)' },
  { value: 'ml', label: 'Mililitros (ml)' },
  { value: 'l', label: 'Litros (l)' },
  { value: 'unidad', label: 'Unidades' },
];

export const ROL_LABEL: Record<Rol, string> = {
  dueno: 'Dueño/a',
  cajero: 'Cajero/a',
};
