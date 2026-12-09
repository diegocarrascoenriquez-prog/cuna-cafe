import { Navigate } from 'react-router-dom';
import { TrendingUp, TrendingDown, Wallet, CalendarDays } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';

export default function DashboardPage() {
  const { profile, isDueno } = useAuth();

  // El cajero/a entra directo a Ventas
  if (profile && !isDueno) return <Navigate to="/ventas" replace />;

  return (
    <div>
      <PageHeader
        title={`Hola${profile?.nombre ? `, ${profile.nombre}` : ''} 👋`}
        subtitle="Resumen del mes. Los números se conectarán cuando tengamos ventas y movimientos."
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total del mes" value="—" icon={CalendarDays} color="bg-amber-400" />
        <StatCard label="Ingresos" value="—" icon={TrendingUp} color="bg-green-500" />
        <StatCard label="Egresos" value="—" icon={TrendingDown} color="bg-red-500" />
        <StatCard label="Ganancia neta" value="—" icon={Wallet} color="bg-gray-900" />
      </div>
    </div>
  );
}
