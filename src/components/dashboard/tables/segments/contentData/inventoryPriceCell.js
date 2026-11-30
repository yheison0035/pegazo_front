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
}) {
  const { can } = usePermissions();
  const canEdit = can('inventory', 'edit');
  const current = info?.[field];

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

  const start = () => {
    if (!canEdit || saving) return;
    setError('');
    setValue(current == null ? '' : String(current));
    setEditing(true);
  };
  const cancel = () => {
    setEditing(false);
    setError('');
  };

  const save = async () => {
    const raw = value.trim();
    if (raw === '' && !allowEmpty) {
      setError('Obligatorio');
      return;
    }
    if (raw !== '') {
      const n = Number(raw);
      if (!Number.isFinite(n) || n < 0) {
        setError('Número ≥ 0');
        return;
      }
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
          <input
            ref={inputRef}
            type="number"
            min={0}
            step="any"
            inputMode="numeric"
            value={value}
            disabled={saving}
            placeholder={allowEmpty ? 'Sin valor' : '0'}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            className="w-28 rounded-lg border border-orange-300 bg-white px-2 py-1 text-right text-sm text-gray-800 shadow-sm focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
          />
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
      onDoubleClick={start}
      title={canEdit ? 'Doble clic para editar' : undefined}
      className={`inline-block rounded px-1 ${
        hasValue ? 'text-gray-700' : 'text-gray-400'
      } ${canEdit ? 'cursor-pointer hover:bg-orange-50' : ''}`}
    >
      {hasValue ? formatCOP(current) : emptyLabel}
    </span>
  );
}
