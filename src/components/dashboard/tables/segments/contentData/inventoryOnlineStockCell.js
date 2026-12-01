'use client';

import { useState } from 'react';
import { XMarkIcon, SwatchIcon } from '@heroicons/react/24/outline';
import { setOnlineStockByColor } from '@/lib/api/routes/inventory';
import usePermissions from '@/hooks/usePermissions';

// Celda "Cantidad tienda online": doble clic para elegir, por COLOR, cuántas
// unidades muestra y vende la tienda online (bucket virtual, no toca el stock
// real). La tienda funciona SOLO con esta cantidad: un color vacío queda SIN
// STOCK en la web (no cae al stock real). El stock físico se edita entrando al
// producto. La columna solo aparece si la empresa tiene tienda online (lo
// controla la tabla).
function toQty(raw) {
  const s = String(raw ?? '').trim();
  if (s === '') return { ok: true, value: null };
  const n = Number(s);
  if (!Number.isInteger(n) || n < 0) return { ok: false };
  return { ok: true, value: n };
}

export default function InventoryOnlineStockCell({ info, onChanged, tapToEdit = false }) {
  const { can } = usePermissions();
  const canEdit = can('inventory', 'edit');

  const variants = Array.isArray(info?.variants) ? info.variants : [];
  const single = info?.onlineStock; // número único legado (si existía)
  const perColor = variants.some((v) => v?.onlineStock != null);

  const [open, setOpen] = useState(false);
  const [colorMap, setColorMap] = useState({}); // { [variantId]: string }
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const startEdit = () => {
    if (!canEdit || saving) return;
    setError('');
    setColorMap(
      Object.fromEntries(
        variants.map((v) => [
          v.id,
          v.onlineStock == null ? '' : String(v.onlineStock),
        ]),
      ),
    );
    setOpen(true);
  };

  const close = () => {
    if (saving) return;
    setOpen(false);
    setError('');
  };

  const save = async () => {
    setError('');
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
      : 'Sin stock';
  const isSet = perColor || single != null;

  return (
    <div className="flex justify-center">
      <span
        onDoubleClick={tapToEdit ? undefined : startEdit}
        onClick={tapToEdit ? startEdit : undefined}
        title={
          canEdit
            ? tapToEdit
              ? 'Toca para elegir la cantidad por color'
              : 'Doble clic para elegir la cantidad por color de la tienda online'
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
            <div className="mb-1 flex items-start justify-between gap-3">
              <div>
                <h3 className="flex items-center gap-1.5 text-base font-semibold text-gray-800">
                  <SwatchIcon className="h-5 w-5 text-indigo-500" />
                  Tienda online por color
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

            {variants.length === 0 ? (
              <p className="py-6 text-center text-sm text-gray-500">
                Este producto no tiene colores configurados.
              </p>
            ) : (
              <>
                <p className="mb-2 mt-3 text-sm font-medium text-gray-700">
                  Cantidad que vende la tienda, por color
                </p>
                <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                  {variants.map((v) => (
                    <div key={v.id} className="flex items-center gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm text-gray-800">
                          {v.color}
                        </p>
                        {v.size && (
                          <p className="text-[11px] text-gray-400">
                            Talla {v.size}
                          </p>
                        )}
                      </div>
                      <input
                        type="number"
                        min={0}
                        step={1}
                        inputMode="numeric"
                        value={colorMap[v.id] ?? ''}
                        disabled={saving}
                        placeholder="Sin stock"
                        onChange={(e) =>
                          setColorMap((m) => ({ ...m, [v.id]: e.target.value }))
                        }
                        className="w-28 flex-none rounded-lg border border-gray-300 px-2 py-1.5 text-center text-sm text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                      />
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-xs text-gray-500">
                  La tienda online vende <strong>solo</strong> estas cantidades.
                  Un color <strong>vacío</strong> queda <strong>sin stock</strong>{' '}
                  en la web. El <strong>stock físico</strong> se edita entrando al
                  producto.
                </p>
              </>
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
                disabled={saving || variants.length === 0}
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
