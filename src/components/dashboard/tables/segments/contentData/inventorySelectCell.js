'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronUpDownIcon } from '@heroicons/react/24/outline';
import { quickEditProduct } from '@/lib/api/routes/inventory';
import usePermissions from '@/hooks/usePermissions';

// Caché de opciones a nivel de módulo (marcas y categorías no cambian entre
// filas), por `field`, para no volver a pedirlas en cada celda.
const CACHE = {};

// Celda de marca / categoría editable con doble clic: abre un desplegable con
// buscador para elegir (o quitar). `field` = 'brandId' | 'categoryId';
// `relKey` = 'brand' | 'category'; `loader` = getBrands | getCategories.
export default function InventorySelectCell({
  info,
  field,
  relKey,
  loader,
  onChanged,
  tapToEdit = false,
}) {
  const { can } = usePermissions();
  const canEdit = can('inventory', 'edit');
  const currentName = info?.[relKey]?.name || '';

  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState(CACHE[field] || []);
  const [q, setQ] = useState('');
  const [saving, setSaving] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open || CACHE[field]) return;
    (async () => {
      try {
        const res = await loader({ limit: 500 });
        const list = Array.isArray(res?.data) ? res.data : [];
        CACHE[field] = list;
        setOptions(list);
      } catch {
        /* si falla, el desplegable queda vacío */
      }
    })();
  }, [open, field, loader]);

  useEffect(() => {
    function onDoc(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    if (open) document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  const choose = async (opt) => {
    const id = opt?.id ?? null;
    setSaving(true);
    try {
      const res = await quickEditProduct(info.id, { [field]: id == null ? '' : id });
      const data = res?.data || {};
      onChanged?.(info.id, {
        [field]: id,
        [relKey]:
          data[relKey] ?? (id == null ? null : { id, name: opt.name }),
      });
      setOpen(false);
      setQ('');
    } catch {
      /* el toast global de la API ya avisa */
    } finally {
      setSaving(false);
    }
  };

  const filtered = q
    ? options.filter((o) =>
        String(o.name || '').toLowerCase().includes(q.toLowerCase()),
      )
    : options;

  return (
    <div ref={ref} className="relative">
      <span
        onDoubleClick={tapToEdit ? undefined : () => canEdit && setOpen(true)}
        onClick={tapToEdit ? () => canEdit && setOpen(true) : undefined}
        title={canEdit ? (tapToEdit ? 'Toca para cambiar' : 'Doble clic para cambiar') : undefined}
        className={`inline-flex items-center gap-1 rounded px-1 ${
          currentName ? 'text-gray-700' : 'text-gray-400'
        } ${canEdit ? 'cursor-pointer hover:bg-orange-50' : ''}`}
      >
        {currentName || '—'}
        {canEdit && <ChevronUpDownIcon className="h-3.5 w-3.5 text-gray-300" />}
      </span>

      {open &&
        (() => {
          const panel = (
            <>
              <input
                autoFocus
                value={q}
                disabled={saving}
                placeholder="Buscar…"
                onChange={(e) => setQ(e.target.value)}
                className="mb-1 w-full rounded-lg border border-gray-200 px-2.5 py-1.5 text-sm outline-none focus:border-orange-300 focus:ring-2 focus:ring-orange-500/15"
              />
              <div className="max-h-56 overflow-y-auto">
                <button
                  type="button"
                  onClick={() => choose(null)}
                  className="block w-full rounded-lg px-2.5 py-1.5 text-left text-sm text-gray-400 transition hover:bg-gray-50"
                >
                  Sin asignar
                </button>
                {filtered.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => choose(o)}
                    className={`block w-full truncate rounded-lg px-2.5 py-1.5 text-left text-sm transition hover:bg-orange-50 ${
                      info?.[field] === o.id
                        ? 'font-semibold text-orange-600'
                        : 'text-gray-700'
                    }`}
                  >
                    {o.name}
                  </button>
                ))}
                {filtered.length === 0 && (
                  <p className="px-2.5 py-2 text-center text-xs text-gray-400">
                    Sin resultados
                  </p>
                )}
              </div>
            </>
          );

          // Móvil (tapToEdit): mini-modal centrado para no recortarse ni
          // desbordar en la cuadrícula angosta. Escritorio: desplegable normal.
          return tapToEdit ? (
            <>
              <div
                className="fixed inset-0 z-[998] bg-black/30"
                onClick={() => setOpen(false)}
              />
              <div className="fixed inset-x-6 top-24 z-[999] mx-auto max-w-xs rounded-2xl border border-gray-200 bg-white p-2 text-left shadow-2xl">
                {panel}
              </div>
            </>
          ) : (
            <div className="absolute left-0 top-full z-50 mt-1 w-56 rounded-xl border border-gray-200 bg-white p-1.5 text-left shadow-xl">
              {panel}
            </div>
          );
        })()}
    </div>
  );
}
