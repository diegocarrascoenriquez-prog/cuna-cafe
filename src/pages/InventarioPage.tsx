import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Search, RefreshCw, Package, AlertTriangle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { isStockBajo } from '../lib/inventario';
import { useAuth } from '../hooks/useAuth';
import type { Ingrediente } from '../types';
import PageHeader from '../components/PageHeader';
import Spinner from '../components/Spinner';
import ErrorBanner from '../components/ErrorBanner';
import ConfirmModal from '../components/ConfirmModal';
import IngredienteCard from '../components/inventario/IngredienteCard';
import IngredienteFormModal from '../components/inventario/IngredienteFormModal';
import AjustarStockModal from '../components/inventario/AjustarStockModal';

type Filtro = 'todos' | 'bajo';

// Supabase puede devolver los "numeric" como texto: los pasamos a número
function normalize(row: Ingrediente): Ingrediente {
  return { ...row, stock: Number(row.stock), stock_minimo: Number(row.stock_minimo) };
}

export default function InventarioPage() {
  const { isDuena } = useAuth();

  // ── Estado ──
  const [ingredientes, setIngredientes] = useState<Ingrediente[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filtro, setFiltro] = useState<Filtro>('todos');

  // Modales
  const [formTarget, setFormTarget] = useState<Ingrediente | 'nuevo' | null>(null);
  const [ajusteTarget, setAjusteTarget] = useState<Ingrediente | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Ingrediente | null>(null);
  const [deleting, setDeleting] = useState(false);

  // ── Datos ──
  const fetchIngredientes = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from('ingredientes')
      .select('*')
      .eq('activo', true)
      .order('nombre');
    if (err) setError(`No se pudo cargar el inventario: ${err.message}`);
    setIngredientes(((data as Ingrediente[] | null) ?? []).map(normalize));
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchIngredientes();
  }, [fetchIngredientes]);

  const cantidadBajos = useMemo(() => ingredientes.filter(isStockBajo).length, [ingredientes]);

  const visibles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ingredientes.filter(
      (i) => (filtro === 'todos' || isStockBajo(i)) && (!q || i.nombre.toLowerCase().includes(q)),
    );
  }, [ingredientes, search, filtro]);

  // ── Acciones ──
  function handleSaved() {
    setFormTarget(null);
    setAjusteTarget(null);
    fetchIngredientes();
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const { error: err } = await supabase.from('ingredientes').delete().eq('id', deleteTarget.id);
    setDeleting(false);
    setDeleteTarget(null);
    if (err) setError(`No se pudo eliminar: ${err.message}`);
    else fetchIngredientes();
  }

  return (
    <div>
      <PageHeader
        title="Inventario"
        subtitle="Stock de ingredientes de la cafetería"
        actions={
          <>
            <button
              type="button"
              onClick={fetchIngredientes}
              className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              <RefreshCw size={16} />
              <span className="hidden sm:inline">Actualizar</span>
            </button>
            <button
              type="button"
              onClick={() => setFormTarget('nuevo')}
              className="flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-2 text-sm font-bold text-gray-900 hover:bg-amber-500"
            >
              <Plus size={16} />
              Nuevo ingrediente
            </button>
          </>
        }
      />

      {error && <ErrorBanner message={error} />}

      {/* Buscador y filtros */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar ingrediente..."
            className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setFiltro('todos')}
            className={`rounded-lg px-3 py-2 text-sm font-semibold ${
              filtro === 'todos' ? 'bg-gray-900 text-white' : 'border border-gray-200 bg-white text-gray-600'
            }`}
          >
            Todos ({ingredientes.length})
          </button>
          <button
            type="button"
            onClick={() => setFiltro('bajo')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold ${
              filtro === 'bajo' ? 'bg-red-500 text-white' : 'border border-gray-200 bg-white text-gray-600'
            }`}
          >
            <AlertTriangle size={14} />
            Stock bajo ({cantidadBajos})
          </button>
        </div>
      </div>

      {/* Lista */}
      {loading ? (
        <Spinner label="Cargando inventario..." />
      ) : visibles.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <Package size={32} className="mb-3 text-gray-300" />
          <p className="font-semibold text-gray-900">
            {ingredientes.length === 0 ? 'Todavía no hay ingredientes' : 'No hay resultados'}
          </p>
          <p className="mt-1 text-sm text-gray-500">
            {ingredientes.length === 0
              ? 'Agrega el primero con el botón "Nuevo ingrediente".'
              : 'Prueba con otra búsqueda o filtro.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibles.map((i) => (
            <IngredienteCard
              key={i.id}
              ingrediente={i}
              canDelete={isDuena}
              onAdjust={setAjusteTarget}
              onEdit={setFormTarget}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      {/* Modales */}
      {formTarget && (
        <IngredienteFormModal
          ingrediente={formTarget === 'nuevo' ? null : formTarget}
          onClose={() => setFormTarget(null)}
          onSaved={handleSaved}
        />
      )}
      {ajusteTarget && (
        <AjustarStockModal ingrediente={ajusteTarget} onClose={() => setAjusteTarget(null)} onSaved={handleSaved} />
      )}
      {deleteTarget && (
        <ConfirmModal
          title="Eliminar ingrediente"
          message={`¿Seguro que quieres eliminar "${deleteTarget.nombre}"? Esta acción no se puede deshacer.`}
          confirmLabel="Eliminar"
          busy={deleting}
          onConfirm={handleDelete}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
