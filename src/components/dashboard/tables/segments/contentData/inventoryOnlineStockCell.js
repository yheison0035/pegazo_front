'use client';

import { useEffect, useRef, useState } from 'react';
import { CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { setOnlineStock } from '@/lib/api/routes/inventory';
import usePermissions from '@/hooks/usePermissions';

// Celda de la columna "Cantidad tienda online": doble clic para editar la
// cantidad VIRTUAL que la tienda online muestra y vende (bucket propio, no toca
// el stock real). Aparecen dos botones (guardar / cancelar) al lado. Vacío =
// la tienda usa el stock real. La columna solo se muestra si la empresa tiene
// tienda online con dominio (lo controla el header/contentData). Requiere
// permiso de edición de inventario.
export default function InventoryOnlineStockCell({ info, onChanged }) {
  const { can } = usePermissions();
  const canEdit = can('inventory', 'edit');

  const current = info?.onlineStock;
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(current == null ? '' : String(current));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (!editing) setValue(current == null ? '' : String(current));
  }, [current, editing]);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  const startEdit = () => {
    if (!canEdit || saving) return;
    setError('');
    setValue(current == null ? '' : String(current));
    setEditing(true);
  };

  const cancel = () => {
    setEditing(false);
    setError('');
    setValue(current == null ? '' : String(current));
  };

  const save = async () => {
    const raw = value.trim();
    // Vacío = limpiar (la tienda vuelve a usar el stock real).
    if (raw !== '') {
      const n = Number(raw);
      if (!Number.isInteger(n) || n < 0) {
        setError('Escribe un número entero mayor o igual a 0 (o déjalo vacío).');
        return;
      }
    }
    const next = raw === '' ? null : Math.floor(Number(raw));
    if (next === (current ?? null)) {
      cancel();
      return;
    }
    setSaving(true);
    setError('');
    try {
      const res = await setOnlineStock(info.id, next);
      const saved = res?.data?.onlineStock ?? next;
      onChanged?.(info.id, saved);
      setValue(saved == null ? '' : String(saved));
      setEditing(false);
    } catch (e) {
      setError(e?.message || 'No se pudo guardar la cantidad.');
    } finally {
      setSaving(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      save();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancel();
    }
  };

  if (editing) {
    return (
      <div className="flex flex-col items-center gap-1">
        <div className="flex items-center gap-1.5">
          <input
            ref={inputRef}
            type="number"
            min={0}
            step={1}
            inputMode="numeric"
            value={value}
            disabled={saving}
            placeholder="Stock real"
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            aria-label="Editar cantidad de la tienda online"
            className="w-24 rounded-lg border border-orange-300 bg-white px-2 py-1 text-center text-[13px] text-gray-800 shadow-sm focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 sm:text-sm"
          />
          <button
            type="button"
            onClick={save}
            disabled={saving}
            title="Guardar"
            aria-label="Guardar cantidad de la tienda online"
            className="inline-flex h-7 w-7 flex-none items-center justify-center rounded-lg bg-orange-500 text-white transition hover:bg-orange-600 disabled:opacity-60"
          >
            <CheckIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={cancel}
            disabled={saving}
            title="Cancelar"
            aria-label="Cancelar edición"
            className="inline-flex h-7 w-7 flex-none items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 transition hover:bg-gray-50 hover:text-gray-700 disabled:opacity-60"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>
        {error && <span className="text-[11px] text-red-500">{error}</span>}
      </div>
    );
  }

  const isSet = current != null;
  return (
    <div className="flex justify-center">
      <span
        onDoubleClick={startEdit}
        title={
          canEdit
            ? 'Doble clic para editar la cantidad de la tienda online'
            : undefined
        }
        className={`inline-flex min-w-[2.5rem] items-center justify-center rounded-full px-2.5 py-1 text-xs font-medium ${
          isSet
            ? 'bg-indigo-50 text-indigo-600'
            : 'bg-gray-100 text-gray-400'
        } ${canEdit ? 'cursor-pointer transition hover:ring-2 hover:ring-indigo-300/50' : ''}`}
      >
        {isSet ? current : 'Stock real'}
      </span>
    </div>
  );
}
