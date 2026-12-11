'use client';

import { useEffect, useState } from 'react';
import { CubeIcon } from '@heroicons/react/24/outline';
import { useToast } from '@/context/toastContext';
import {
  getWebsiteConfig,
  updateWebsiteConfig,
} from '@/lib/api/routes/website';

// Interruptor GLOBAL de la empresa que decide qué cantidad usa la tienda online
// para TODOS los productos publicados:
//   ON  => la "Cantidad tienda online" de cada producto (Inventory.onlineStock);
//          si un producto no la tiene fijada, cae a su stock real.
//   OFF => el STOCK REAL de bodega ("Cantidad") para todos.
// Se guarda en Company.ecommerceUseOnlineStock vía /website/admin/config.
export default function OnlineStockModeSettings() {
  const toast = useToast();
  const [useOnline, setUseOnline] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await getWebsiteConfig();
        // Por defecto ON (comportamiento histórico) si el backend no lo envía.
        setUseOnline(data?.ecommerceUseOnlineStock !== false);
      } catch (e) {
        toast.show({ type: 'error', message: e.message || 'Error al cargar' });
      } finally {
        setLoading(false);
      }
    })();
  }, [toast]);

  const toggle = async () => {
    if (saving) return;
    const next = !useOnline;
    // Optimista: refleja el cambio y revierte si el guardado falla.
    setUseOnline(next);
    setSaving(true);
    try {
      await updateWebsiteConfig({ ecommerceUseOnlineStock: next });
      toast.show({
        type: 'success',
        message: next
          ? 'La tienda usará la «Cantidad tienda online» de cada producto'
          : 'La tienda usará el stock real de bodega',
      });
    } catch (e) {
      setUseOnline(!next);
      toast.show({ type: 'error', message: e.message || 'No se pudo guardar' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-start gap-2">
        <div className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-orange-100 text-orange-600">
          <CubeIcon className="h-6 w-6" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-800">
            Cantidad que usa la tienda online
          </h3>
          <p className="text-xs text-gray-500">
            Un solo interruptor para todos los productos publicados. Elige si la
            tienda muestra y vende según la «Cantidad tienda online» de cada
            producto o según el stock real de bodega.
          </p>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Cargando…</p>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4 rounded-xl border border-gray-100 bg-gray-50/60 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-gray-800">
                {useOnline
                  ? 'Usando la «Cantidad tienda online»'
                  : 'Usando el stock real de bodega'}
              </p>
              <p className="mt-0.5 text-xs text-gray-500">
                {useOnline
                  ? 'Cada producto se vende con su «Cantidad tienda online». Si no la tiene fijada, usa su stock real.'
                  : 'Todos los productos se venden con su «Cantidad» (stock real), ignorando la «Cantidad tienda online».'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={useOnline}
              aria-label="Usar la Cantidad tienda online"
              onClick={toggle}
              disabled={saving}
              className={`relative inline-flex h-7 w-12 flex-none items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500/40 disabled:opacity-60 ${
                useOnline ? 'bg-orange-500' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  useOnline ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {!useOnline && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">
              <b>Ten en cuenta:</b> con el stock real de bodega, la tienda vende
              sobre las mismas existencias que el punto físico. Si vendes el mismo
              inventario en tienda física y online, pueden coincidir ventas sobre
              las mismas unidades.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
