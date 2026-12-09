import { useState } from 'react';
import type { FormEvent } from 'react';
import { Plus, Minus } from 'lucide-react';
import Modal from '../Modal';
import { supabase } from '../../lib/supabase';
import { formatCantidad } from '../../lib/format';
import type { Ingrediente } from '../../types';

interface AjustarStockModalProps {
  ingrediente: Ingrediente;
  onClose: () => void;
  onSaved: () => void;
}

type Tipo = 'entrada' | 'salida';

function friendlyError(message: string): string {
  if (message.includes('Stock insuficiente')) return 'No hay suficiente stock para descontar esa cantidad.';
  return message;
}

export default function AjustarStockModal({ ingrediente, onClose, onSaved }: AjustarStockModalProps) {
  const [tipo, setTipo] = useState<Tipo>('entrada');
  const [cantidad, setCantidad] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const valor = Number(cantidad || 0);
  const nuevoStock = tipo === 'entrada' ? ingrediente.stock + valor : ingrediente.stock - valor;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!(valor > 0)) return setError('Escribe una cantidad mayor a 0.');

    setSaving(true);
    // La suma/resta se hace dentro de Supabase (función ajustar_stock),
    // así dos personas a la vez no se pisan el stock.
    const { error: err } = await supabase.rpc('ajustar_stock', {
      p_ingrediente_id: ingrediente.id,
      p_cantidad: tipo === 'entrada' ? valor : -valor,
    });
    setSaving(false);

    if (err) return setError(friendlyError(err.message));
    onSaved();
  }

  return (
    <Modal title={`Ajustar: ${ingrediente.nombre}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setTipo('entrada')}
            className={`flex items-center justify-center gap-1.5 rounded-lg border-2 py-2.5 text-sm font-semibold ${
              tipo === 'entrada' ? 'border-green-500 bg-green-500 text-white' : 'border-gray-200 text-gray-500'
            }`}
          >
            <Plus size={16} />
            Entrada (compra)
          </button>
          <button
            type="button"
            onClick={() => setTipo('salida')}
            className={`flex items-center justify-center gap-1.5 rounded-lg border-2 py-2.5 text-sm font-semibold ${
              tipo === 'salida' ? 'border-red-500 bg-red-500 text-white' : 'border-gray-200 text-gray-500'
            }`}
          >
            <Minus size={16} />
            Salida (merma)
          </button>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Cantidad ({ingrediente.unidad})</label>
          <input
            autoFocus
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={cantidad}
            onChange={(e) => setCantidad(e.target.value)}
            placeholder="0"
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-lg outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30"
          />
        </div>

        <div className="rounded-xl bg-gray-50 px-4 py-3 text-sm">
          <div className="flex justify-between text-gray-500">
            <span>Stock actual</span>
            <span>
              {formatCantidad(ingrediente.stock)} {ingrediente.unidad}
            </span>
          </div>
          <div className="mt-1 flex justify-between font-semibold text-gray-900">
            <span>Quedará en</span>
            <span className={nuevoStock < 0 ? 'text-red-500' : ''}>
              {formatCantidad(nuevoStock)} {ingrediente.unidad}
            </span>
          </div>
        </div>

        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-lg bg-amber-400 py-2.5 text-sm font-bold text-gray-900 hover:bg-amber-500 disabled:opacity-50"
        >
          {saving ? 'Guardando...' : 'Confirmar ajuste'}
        </button>
      </form>
    </Modal>
  );
}
