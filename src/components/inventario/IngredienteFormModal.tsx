import { useState } from 'react';
import type { FormEvent } from 'react';
import Modal from '../Modal';
import { supabase } from '../../lib/supabase';
import { UNIDADES } from '../../types';
import type { Ingrediente, Unidad } from '../../types';

interface IngredienteFormModalProps {
  /** null = crear nuevo; con valor = editar */
  ingrediente: Ingrediente | null;
  onClose: () => void;
  onSaved: () => void;
}

const inputClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30';

function friendlyError(message: string): string {
  if (message.includes('duplicate key')) return 'Ya existe un ingrediente con ese nombre.';
  return message;
}

export default function IngredienteFormModal({ ingrediente, onClose, onSaved }: IngredienteFormModalProps) {
  const isEdit = ingrediente !== null;
  const [nombre, setNombre] = useState(ingrediente?.nombre ?? '');
  const [unidad, setUnidad] = useState<Unidad>(ingrediente?.unidad ?? 'g');
  const [stock, setStock] = useState(ingrediente ? String(ingrediente.stock) : '');
  const [stockMinimo, setStockMinimo] = useState(ingrediente ? String(ingrediente.stock_minimo) : '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const nombreLimpio = nombre.trim();
    const minimo = Number(stockMinimo || 0);
    const stockInicial = Number(stock || 0);
    if (!nombreLimpio) return setError('Escribe el nombre.');
    if (minimo < 0 || stockInicial < 0) return setError('Las cantidades no pueden ser negativas.');

    setSaving(true);
    // Al editar NO se cambia el stock aquí: para eso está el botón "Ajustar"
    const { error: err } = ingrediente
      ? await supabase
          .from('ingredientes')
          .update({ nombre: nombreLimpio, unidad, stock_minimo: minimo })
          .eq('id', ingrediente.id)
      : await supabase
          .from('ingredientes')
          .insert({ nombre: nombreLimpio, unidad, stock: stockInicial, stock_minimo: minimo });
    setSaving(false);

    if (err) return setError(friendlyError(err.message));
    onSaved();
  }

  return (
    <Modal title={isEdit ? 'Editar ingrediente' : 'Nuevo ingrediente'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Nombre</label>
          <input
            autoFocus
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej: Café en grano"
            className={inputClass}
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Unidad de medida</label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {UNIDADES.map((u) => (
              <button
                key={u.value}
                type="button"
                onClick={() => setUnidad(u.value)}
                className={`rounded-lg border-2 px-2 py-2 text-xs font-semibold transition-colors ${
                  unidad === u.value
                    ? 'border-amber-400 bg-amber-400 text-gray-900'
                    : 'border-gray-200 text-gray-500 hover:border-amber-300'
                }`}
              >
                {u.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {!isEdit && (
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Stock actual</label>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                placeholder="0"
                className={inputClass}
              />
            </div>
          )}
          <div className={isEdit ? 'col-span-2' : ''}>
            <label className="mb-1 block text-sm font-medium text-gray-700">Avisar si baja de</label>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={stockMinimo}
              onChange={(e) => setStockMinimo(e.target.value)}
              placeholder="0"
              className={inputClass}
            />
          </div>
        </div>

        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-lg bg-amber-400 py-2.5 text-sm font-bold text-gray-900 hover:bg-amber-500 disabled:opacity-50"
        >
          {saving ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Agregar ingrediente'}
        </button>
      </form>
    </Modal>
  );
}
