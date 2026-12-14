'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  ExclamationTriangleIcon,
  ArrowPathIcon,
  PhoneIcon,
  EnvelopeIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';

import RoleGuard from '@/auth/roleGuard';
import { useToast } from '@/context/toastContext';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import Button from '@/components/ui/Button';
import { getBankInvalidHits } from '@/lib/api/routes/bank';

function fmtDate(d) {
  if (!d) return '—';
  try {
    return new Date(d).toLocaleString('es-CO', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return String(d);
  }
}

function maskToken(t) {
  if (!t) return '—';
  if (t.length <= 12) return t;
  return `${t.slice(0, 6)}…${t.slice(-4)}`;
}

export default function PlatformBankAlerts() {
  const { show } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getBankInvalidHits();
      setItems(res?.data || []);
    } catch (e) {
      show({
        type: 'error',
        message: e?.message || 'No se pudieron cargar las alertas.',
      });
    } finally {
      setLoading(false);
    }
  }, [show]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const attributed = items.filter((h) => h.company).length;
  const totalHits = items.reduce((s, h) => s + (h.hits || 0), 0);

  return (
    <RoleGuard allowedRoles={['SUPER_PLATFORM_ADMIN']}>
      <div className="relative w-full p-4">
        <LoadingOverlay show={loading} text="Cargando alertas..." />

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-semibold">
              <ExclamationTriangleIcon className="h-6 w-6 text-amber-500" />
              Alertas de banco
            </h1>
            <p className="max-w-2xl text-sm text-gray-500">
              Enlaces (llaves) desactualizados. Cuando un negocio regenera su
              llave pero su ayudante de Gmail (Apps Script) sigue enviando a la
              llave vieja, las notificaciones de consignación dejan de llegar en
              silencio. Aquí aparece cada intento a una llave que ya no existe,
              para avisarle al cliente que actualice su ayudante.
            </p>
          </div>
          <Button variant="secondary" onClick={fetchData}>
            <ArrowPathIcon className="mr-1 h-4 w-4" />
            Actualizar
          </Button>
        </div>

        {items.length > 0 && (
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
              <p className="text-xs uppercase tracking-wide text-gray-400">
                Enlaces afectados
              </p>
              <p className="mt-1 text-2xl font-semibold text-gray-800">
                {items.length}
              </p>
            </div>
            <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
              <p className="text-xs uppercase tracking-wide text-gray-400">
                Con negocio identificado
              </p>
              <p className="mt-1 text-2xl font-semibold text-emerald-600">
                {attributed}
              </p>
            </div>
            <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
              <p className="text-xs uppercase tracking-wide text-gray-400">
                Intentos perdidos
              </p>
              <p className="mt-1 text-2xl font-semibold text-amber-600">
                {totalHits}
              </p>
            </div>
          </div>
        )}

        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
          <strong>Cómo se arregla:</strong> contacta al negocio y pídele que
          entre a <em>Tienda online → Banco</em> y use el botón{' '}
          <em>“Actualizar el ayudante”</em>, que reemplaza la línea de la llave
          en su Apps Script. Al regenerar o actualizar correctamente, la alerta
          desaparece sola.
        </div>

        {items.length === 0 && !loading ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-gray-200 bg-white py-16 text-center text-gray-400">
            <CheckCircleIcon className="h-10 w-10 text-emerald-400" />
            <span>Todo en orden. No hay enlaces desactualizados.</span>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-400">
                  <th className="px-4 py-3 font-medium">Negocio</th>
                  <th className="px-4 py-3 font-medium">Contacto</th>
                  <th className="px-4 py-3 font-medium">Llave vieja</th>
                  <th className="px-4 py-3 text-right font-medium">Intentos</th>
                  <th className="px-4 py-3 font-medium">Primer intento</th>
                  <th className="px-4 py-3 font-medium">Último intento</th>
                </tr>
              </thead>
              <tbody>
                {items.map((h) => (
                  <tr
                    key={h.id}
                    className="border-b border-gray-50 last:border-0 hover:bg-gray-50"
                  >
                    <td className="px-4 py-3">
                      {h.company ? (
                        <span className="font-medium text-gray-800">
                          {h.company.name}
                        </span>
                      ) : (
                        <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-500">
                          Sin atribuir
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {h.company ? (
                        <div className="flex flex-col gap-1 text-xs">
                          {h.company.phone && (
                            <span className="flex items-center gap-1">
                              <PhoneIcon className="h-3.5 w-3.5 text-gray-400" />
                              {h.company.phone}
                            </span>
                          )}
                          {h.company.email && (
                            <span className="flex items-center gap-1">
                              <EnvelopeIcon className="h-3.5 w-3.5 text-gray-400" />
                              {h.company.email}
                            </span>
                          )}
                          {!h.company.phone && !h.company.email && '—'}
                        </div>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">
                      {maskToken(h.token)}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-amber-600">
                      {h.hits}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {fmtDate(h.firstSeenAt)}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {fmtDate(h.lastSeenAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <p className="mt-3 text-xs text-gray-400">
          Los negocios “Sin atribuir” usaban una llave que se perdió antes de que
          registráramos el enlace anterior. Si solo hay un negocio con el banco
          activo y notificaciones caídas, lo más probable es que sea ese.
        </p>
      </div>
    </RoleGuard>
  );
}
