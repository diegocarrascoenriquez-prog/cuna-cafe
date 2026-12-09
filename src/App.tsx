import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AuthProvider from './contexts/AuthProvider';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/AppLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import InventarioPage from './pages/InventarioPage';
import ComingSoonPage from './pages/ComingSoonPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="inventario" element={<InventarioPage />} />
            <Route
              path="ventas"
              element={<ComingSoonPage title="Ventas" description="Aquí estará el punto de venta: el menú con fotos y precios para registrar lo que pide cada cliente." />}
            />
            <Route
              path="movimientos"
              element={<ComingSoonPage title="Ingresos / Egresos" description="Aquí se registrarán los gastos e ingresos manuales: mercadería, luz, suministros, etc." />}
            />
            <Route
              path="turnos"
              element={<ComingSoonPage title="Turnos de caja" description="Aquí se hará la apertura y el cierre de caja de cada turno." />}
            />
            <Route
              path="reportes"
              element={<ComingSoonPage title="Reportes" description="Aquí verás ventas por categoría, comparación de meses, productos más vendidos y el CSV para el contador." />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
