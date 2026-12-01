'use client';

import { useEffect, useRef, useState } from 'react';
import { CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { quickEditProduct } from '@/lib/api/routes/inventory';
import usePermissions from '@/hooks/usePermissions';
import { formatCOP } from '@/lib/api/utils/utils';

// Celda de precio editable con doble clic (precio físico / online / anterior).
// `field` = 'salePrice' | 'onlinePrice' | 'oldPrice'. `allowEmpty` permite
// dejarlo vacío (online/anterior → null). No abre el producto completo.
export default function InventoryPriceCell({
  info,
  field,
  allowEmpty = false,
  emptyLabel = '—',
  onChanged,
  tapToEdit = false,
}) {
  const { can } = usePermissions();
  const canEdit = can('inventory', 'edit');
  const current = info?.[field];

  // `value` guarda SOLO dígitos (pesos enteros); en pantalla se muestra con
  // separador de miles. Al guardar se envía el número.
  const toDigits = (v) => (v == null ? '' : String(Math.round(Number(v))));
  const grouped = (digits) =>
    digits === '' ? '' : Number(digits).toLocaleString('es-CO');

  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(toDigits(current));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (!editing) setValue(toDigits(current));
  }, [current, editing]);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  const start = () => {
    if (!canEdit || saving) return;
    setError('');
    setValue(toDigits(current));
    setEditing(true);
  };
  const cancel = () => {
    setEditing(false);
    setError('');
  };

  const save = async () => {
    const raw = value; // solo dígitos
    if (raw === '' && !allowEmpty) {
      setError('Obligatorio');
      return;
    }
    const next = raw === '' ? null : Number(raw);
    if (next === (current ?? null)) {
      cancel();
      return;
    }
    setSaving(true);
    setError('');
    try {
      const res = await quickEditProduct(info.id, {
        [field]: raw === '' ? '' : next,
      });
      const data = res?.data || {};
      onChanged?.(info.id, { [field]: data[field] ?? next });
      setEditing(false);
    } catch (e) {
      setError(e?.message || 'Error');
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
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-1.5">
          <div className="relative">
            <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-sm text-gray-400">
              $
            </span>
            <input
              ref={inputRef}
              type="text"
              inputMode="numeric"
              value={grouped(value)}
              disabled={saving}
              placeholder={allowEmpty ? 'Sin valor' : '0'}
              onChange={(e) =>
                setValue(e.target.value.replace(/\D/g, ''))
              }
              onKeyDown={onKeyDown}
              className="w-24 min-w-0 flex-1 rounded-lg border border-orange-300 bg-white py-1 pl-5 pr-2 text-right text-sm text-gray-800 shadow-sm focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 sm:w-32 sm:flex-none"
            />
          </div>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            title="Guardar"
            className="inline-flex h-7 w-7 flex-none items-center justify-center rounded-lg bg-orange-500 text-white transition hover:bg-orange-600 disabled:opacity-60"
          >
            <CheckIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={cancel}
            disabled={saving}
            title="Cancelar"
            className="inline-flex h-7 w-7 flex-none items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 transition hover:bg-gray-50 disabled:opacity-60"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>
        {error && <span className="text-[11px] text-red-500">{error}</span>}
      </div>
    );
  }

  const hasValue = current != null && current !== '';
  return (
    <span
      onDoubleClick={tapToEdit ? undefined : start}
      onClick={tapToEdit ? start : undefined}
      title={canEdit ? (tapToEdit ? 'Toca para editar' : 'Doble clic para editar') : undefined}
      className={`inline-block rounded px-1 ${
        hasValue ? 'text-gray-700' : 'text-gray-400'
      } ${canEdit ? 'cursor-pointer hover:bg-orange-50' : ''}`}
    >
      {hasValue ? formatCOP(current) : emptyLabel}
    </span>
  );
}
