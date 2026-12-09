import { NavLink } from 'react-router-dom';
import { Coffee, LogOut } from 'lucide-react';
import { APP_NAME, APP_SUBTITLE } from '../config';
import { ROL_LABEL } from '../types';
import type { Profile } from '../types';
import { NAV_ITEMS } from './navItems';

interface SidebarProps {
  profile: Profile | null;
  onNavigate: () => void;
  onSignOut: () => void;
}

function linkClass({ isActive }: { isActive: boolean }) {
  return `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
    isActive ? 'bg-amber-400 text-gray-900' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
  }`;
}

export default function Sidebar({ profile, onNavigate, onSignOut }: SidebarProps) {
  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.roles || (profile && item.roles.includes(profile.rol)),
  );

  return (
    <aside className="flex h-full w-60 flex-col bg-gray-900">
      {/* Logo */}
      <div className="flex items-center gap-3 border-b border-gray-800 px-4 py-4">
        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-amber-400">
          <Coffee size={18} className="text-gray-900" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-white">{APP_NAME}</p>
          <p className="text-xs text-gray-500">{APP_SUBTITLE}</p>
        </div>
      </div>

      {/* Navegación */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {visibleItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={linkClass} onClick={onNavigate}>
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Usuario */}
      <div className="border-t border-gray-800 px-3 py-3">
        <div className="mb-1 flex items-center gap-3 px-2 py-1.5">
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-amber-400">
            <span className="text-sm font-bold text-gray-900">
              {profile?.nombre?.[0]?.toUpperCase() ?? '?'}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">{profile?.nombre ?? 'Usuario'}</p>
            <p className="text-xs text-gray-500">{profile ? ROL_LABEL[profile.rol] : ''}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-400 transition-colors hover:bg-gray-800 hover:text-white"
        >
          <LogOut size={18} />
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
