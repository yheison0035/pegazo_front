'use client';

import { useMemo, useState } from 'react';
import {
  XMarkIcon,
  SwatchIcon,
  HashtagIcon,
} from '@heroicons/react/24/outline';
import {
  setOnlineStock,
  setOnlineStockByColor,
} from '@/lib/api/routes/inventory';
import usePermissions from '@/hooks/usePermissions';

// Celda "Cantidad tienda online": doble clic para editar la cantidad VIRTUAL que
// la tienda online muestra y vende (bucket propio, no toca el stock real). Se
// puede editar como un número ÚNICO del producto o POR COLOR (cada variante su
// cantidad), porque en la tienda los productos se muestran por colores. La
// columna solo aparece si la empresa tiene tienda online (lo controla la tabla).
function toQty(raw) {
  const s = String(raw ?? '').trim();
  if (s === '') return { ok: true, value: null };
  const n = Number(s);
  if (!Number.isInteger(n) || n < 0) return { ok: false };
  return { ok: true, value: n };
}

export default function InventoryOnlineStockCell({ info, onChanged }) {
  const { can } = usePermissions();
  const canEdit = can('inventory', 'edit');

  const variants = useMemo(
    () => (Array.isArray(info?.variants) ? info.variants : []),
    [info?.variants],
  );
  const single = info?.onlineStock;
  const perColor = variants.some((v) => v?.onlineStock != null);
  const multiColor = variants.length > 1;

  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState('single'); // 'single' | 'colors'
  const [value, setValue] = useState('');
  const [colorMap, setColorMap] = useState({}); // { [variantId]: string }
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const startEdit = () => {
    if (!canEdit || saving) return;
    setError('');
    setValue(single == null ? '' : String(single));
    setColorMap(
      Object.fromEntries(
        variants.map((v) => [v.id, v.onlineStock == null ? '' : String(v.onlineStock)]),
      ),
    );
    // Arranca en el modo que ya usa el producto.
    setMode(perColor ? 'colors' : 'single');
    setOpen(true);
  };

  const close = () => {
    if (saving) return;
    setOpen(false);
    setError('');
  };

  const save = async () => {
    setError('');
    if (mode === 'single') {
      const parsed = toQty(value);
      if (!parsed.ok) {
        setError('Escribe un número entero ≥ 0 (o déjalo vacío).');
        return;
      }
      setSaving(true);
      try {
        const res = await setOnlineStock(info.id, parsed.value);
        const data = res?.data || {};
        onChanged?.(info.id, {
          onlineStock: data.onlineStock ?? parsed.value,
          variants: data.variants ?? variants.map((v) => ({ ...v, onlineStock: null })),
        });
        setOpen(false);
      } catch (e) {
        setError(e?.message || 'No se pudo guardar.');
      } finally {
        setSaving(false);
      }
      return;
    }

    // Por color
    const payload = [];
    for (const v of variants) {
      const parsed = toQty(colorMap[v.id]);
      if (!parsed.ok) {
        setError(`Revisa la cantidad del color “${v.color}”.`);
        return;
      }
      payload.push({ variantId: v.id, onlineStock: parsed.value });
    }
    setSaving(true);
    try {
      const res = await setOnlineStockByColor(info.id, payload);
      const data = res?.data || {};
      onChanged?.(info.id, {
        onlineStock: data.onlineStock ?? null,
        variants: data.variants ?? variants,
      });
      setOpen(false);
    } catch (e) {
      setError(e?.message || 'No se pudo guardar.');
    } finally {
      setSaving(false);
    }
  };

  // ---- Colapsado (lo que se ve en la tabla) ----
  const totalColors = variants.reduce(
    (s, v) => s + (v?.onlineStock != null ? Number(v.onlineStock) : 0),
    0,
  );
  const label = perColor
    ? `${totalColors} · colores`
    : single != null
      ? String(single)
      : 'Stock real';
  const isSet = perColor || single != null;

  return (
    <div className="flex justify-center">
      <span
        onDoubleClick={startEdit}
        title={
          canEdit
            ? 'Doble clic para editar la cantidad de la tienda online'
            : undefined
        }
        className={`inline-flex min-w-[2.5rem] items-center justify-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
          isSet ? 'bg-indigo-50 text-indigo-600' : 'bg-gray-100 text-gray-400'
        } ${canEdit ? 'cursor-pointer transition hover:ring-2 hover:ring-indigo-300/50' : ''}`}
      >
        {perColor && <SwatchIcon className="h-3.5 w-3.5" />}
        {label}
      </span>

      {open && (
        <div
          className="fixed inset-0 z-[999] flex items-center justify-center bg-black/40 p-4"
          onClick={close}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-gray-800">
                  Cantidad tienda online
                </h3>
                <p className="line-clamp-1 text-xs text-gray-500">{info?.name}</p>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Cerrar"
                className="rounded-lg p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            {/* Selector de modo */}
            {multiColor && (
              <div className="mb-4 grid grid-cols-2 gap-2 rounded-xl bg-gray-100 p-1">
                <button
                  type="button"
                  onClick={() => setMode('single')}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-sm font-medium transition ${
                    mode === 'single'
                      ? 'bg-white text-indigo-600 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <HashtagIcon className="h-4 w-4" />
                  Un número
                </button>
                <button
                  type="button"
                  onClick={() => setMode('colors')}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-sm font-medium transition ${
                    mode === 'colors'
                      ? 'bg-white text-indigo-600 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <SwatchIcon className="h-4 w-4" />
                  Por color
                </button>
              </div>
            )}

            {mode === 'single' ? (
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Cantidad para toda la tienda
                </label>
                <input
                  type="number"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  value={value}
                  disabled={saving}
                  placeholder="Vacío = usa el stock real"
                  onChange={(e) => setValue(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2.5 text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                  autoFocus
                />
                <p className="mt-1.5 text-xs text-gray-500">
                  Es un número único que la tienda usa para todos los colores. Al
                  guardar, se borran las cantidades por color.
                </p>
              </div>
            ) : (
              <div>
                <p className="mb-2 text-sm font-medium text-gray-700">
                  Cantidad por color
                </p>
                <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                  {variants.map((v) => (
                    <div key={v.id} className="flex items-center gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm text-gray-800">{v.color}</p>
                        {v.size && (
                          <p className="text-[11px] text-gray-400">Talla {v.size}</p>
                        )}
                      </div>
                      <input
                        type="number"
                        min={0}
                        step={1}
                        inputMode="numeric"
                        value={colorMap[v.id] ?? ''}
                        disabled={saving}
                        placeholder="Stock real"
                        onChange={(e) =>
                          setColorMap((m) => ({ ...m, [v.id]: e.target.value }))
                        }
                        className="w-28 flex-none rounded-lg border border-gray-300 px-2 py-1.5 text-center text-sm text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                      />
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-xs text-gray-500">
                  Deja un color vacío para que use su stock real. Al guardar, se
                  borra el número único del producto.
                </p>
              </div>
            )}

            {error && <p className="mt-3 text-sm text-red-500">{error}</p>}

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={close}
                disabled={saving}
                className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-60"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={save}
                disabled={saving}
                className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {saving ? 'Guardando…' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
