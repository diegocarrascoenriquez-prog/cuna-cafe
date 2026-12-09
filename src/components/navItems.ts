import type { ElementType } from 'react';
import {
  LayoutDashboard,
  ShoppingCart,
  ArrowLeftRight,
  Package,
  Clock,
  BarChart3,
} from 'lucide-react';
import type { Rol } from '../types';

export interface NavItem {
  to: string;
  label: string;
  icon: ElementType;
  end?: boolean;
  /** Si se define, solo esos roles ven la opción */
  roles?: Rol[];
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true, roles: ['duena'] },
  { to: '/ventas', label: 'Ventas', icon: ShoppingCart },
  { to: '/movimientos', label: 'Ingresos / Egresos', icon: ArrowLeftRight },
  { to: '/inventario', label: 'Inventario', icon: Package },
  { to: '/turnos', label: 'Turnos de caja', icon: Clock },
  { to: '/reportes', label: 'Reportes', icon: BarChart3, roles: ['duena'] },
];
