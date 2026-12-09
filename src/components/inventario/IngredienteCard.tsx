import { AlertTriangle, ArrowDownUp, Pencil, Trash2 } from 'lucide-react';
import { formatCantidad } from '../../lib/format';
import { isStockBajo } from '../../lib/inventario';
import type { Ingrediente } from '../../types';

interface IngredienteCardProps {
  ingrediente: Ingrediente;
  canDelete: boolean;
  onAdjust: (i: Ingrediente) => void;
  onEdit: (i: Ingrediente) => void;
  onDelete: (i: Ingrediente) => void;
}

export default function IngredienteCard({ ingrediente: i, canDelete, onAdjust, onEdit, onDelete }: IngredienteCardProps) {
  const bajo = isStockBajo(i);

  return (
    <div
      className={`flex flex-col rounded-2xl border bg-white p-4 shadow-sm ${
        bajo ? 'border-red-200' : 'border-gray-100'
      }`}
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <p className="font-semibold text-gray-900">{i.nombre}</p>
        {bajo && (
          <span className="flex flex-shrink-0 items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-600">
            <AlertTriangle size={12} />
            Bajo
          </span>
        )}
      </div>

      <p className={`text-2xl font-bold ${bajo ? 'text-red-500' : 'text-gray-900'}`}>
        {formatCantidad(i.stock)} <span className="text-sm font-medium text-gray-500">{i.unidad}</span>
      </p>
      <p className="mb-4 text-xs text-gray-400">
        Mínimo: {formatCantidad(i.stock_minimo)} {i.unidad}
      </p>

      <div className="mt-auto flex gap-2">
        <button
          type="button"
          onClick={() => onAdjust(i)}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-amber-400 py-2 text-sm font-semibold text-gray-900 hover:bg-amber-500"
        >
          <ArrowDownUp size={16} />
          Ajustar
        </button>
        <button
          type="button"
          onClick={() => onEdit(i)}
          className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-gray-50 hover:text-gray-900"
          aria-label="Editar"
        >
          <Pencil size={16} />
        </button>
        {canDelete && (
          <button
            type="button"
            onClick={() => onDelete(i)}
            className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:border-red-200 hover:bg-red-50 hover:text-red-500"
            aria-label="Eliminar"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
