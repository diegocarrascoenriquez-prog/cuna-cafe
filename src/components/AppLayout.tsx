import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { APP_NAME } from '../config';
import { useAuth } from '../hooks/useAuth';
import Sidebar from './Sidebar';

export default function AppLayout() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function handleSignOut() {
    await signOut();
    navigate('/login', { replace: true });
  }

  function closeSidebar() {
    setSidebarOpen(false);
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Sidebar en computadora */}
      <div className="hidden flex-shrink-0 md:flex">
        <Sidebar profile={profile} onNavigate={closeSidebar} onSignOut={handleSignOut} />
      </div>

      {/* Sidebar en celular (se abre encima) */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={closeSidebar} />
          <div className="absolute left-0 top-0 z-50 flex h-full">
            <Sidebar profile={profile} onNavigate={closeSidebar} onSignOut={handleSignOut} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Barra superior en celular */}
        <div className="flex items-center gap-3 border-b border-gray-800 bg-gray-900 px-4 py-3 md:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            className="text-gray-300"
            aria-label="Abrir menú"
          >
            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <p className="text-sm font-bold text-white">{APP_NAME}</p>
        </div>

        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
