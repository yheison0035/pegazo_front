'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  XMarkIcon,
  ClockIcon,
  UserIcon,
  ScissorsIcon,
  CubeIcon,
  CreditCardIcon,
} from '@heroicons/react/24/outline';
import { getServicePerformanceDay } from '@/lib/api/routes/delivered_sales';
import { formatCOP } from '@/lib/api/utils/utils';

const PAYMENT_LABELS = {
  EFECTIVO: 'Efectivo',
  BANCOLOMBIA: 'Bancolombia',
  TRANSFERENCIA: 'Transferencia',
  DATAFONO: 'Datáfono',
  ADDI: 'Addi',
  CREDITO: 'Crédito / Fiado',
};

const DOW = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
function longDate(key) {
  const [y, m, d] = String(key).split('-').map(Number);
  if (!y || !m || !d) return key;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return `${DOW[dt.getUTCDay()]} ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;
}
function hourOf(value) {
  try {
    return new Date(value).toLocaleTimeString('es-CO', {
      timeZone: 'America/Bogota',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return '';
  }
}

// Detalle completo de un día de una persona: cada venta con su hora, el cliente,
// los servicios/productos y la comisión. Responsive (tarjetas que se adaptan).
export default function ServiceDayDetailModal({
  day,
  userId,
  localId,
  userName,
  onClose,
}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await getServicePerformanceDay({ date: day, localId, userId });
      setData(res?.data || null);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [day, localId, userId]);

  useEffect(() => {
    load();
  }, [load]);

  const sales = data?.sales || [];
  const totals = data?.totals || {};

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center bg-black/60 p-3 pt-[4vh] backdrop-blur-sm sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
      >
        {/* Encabezado */}
        <div className="flex items-start justify-between gap-3 bg-gradient-to-r from-[#111827] to-[#374151] px-4 py-4 text-white sm:px-6 sm:py-5">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-wide text-gray-300">
              Detalle del día
            </p>
            <h2 className="truncate text-lg font-bold sm:text-xl">
              {longDate(day)}
            </h2>
            <p className="truncate text-sm text-gray-300">
              {userName || data?.userName || 'Usuario'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-xl p-1.5 text-gray-300 hover:bg-white/10 hover:text-white"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {/* Resumen del día */}
        {!loading && !error && sales.length > 0 && (
          <div className="grid grid-cols-2 gap-px bg-gray-100 text-center sm:grid-cols-4">
            <Summary label="Ventas" value={totals.count || 0} plain />
            <Summary label="Total" value={formatCOP(totals.total || 0)} />
            <Summary
              label="Com. cortes"
              value={formatCOP(totals.servicesCommission || 0)}
              tone="text-green-600"
            />
            <Summary
              label="Com. productos"
              value={formatCOP(totals.productsCommission || 0)}
              tone="text-blue-600"
            />
          </div>
        )}

        {/* Lista de ventas */}
        <div className="flex-1 overflow-y-auto bg-gray-50 px-3 py-4 sm:px-5">
          {loading ? (
            <p className="py-16 text-center text-sm text-gray-400">
              Cargando el detalle del día…
            </p>
          ) : error ? (
            <p className="py-16 text-center text-sm text-red-500">
              No se pudo cargar el detalle. Intenta de nuevo.
            </p>
          ) : sales.length === 0 ? (
            <p className="py-16 text-center text-sm text-gray-400">
              Sin ventas este día.
            </p>
          ) : (
            <div className="space-y-3">
              {sales.map((sale) => (
                <div
                  key={sale.id}
                  className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
                >
                  {/* Cabecera de la venta */}
                  <div className="flex flex-col gap-2 border-b border-gray-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-gray-900">
                        <ClockIcon className="h-4 w-4 text-gray-400" />
                        {hourOf(sale.time)}
                      </span>
                      <span className="text-xs font-medium text-gray-400">
                        {sale.code}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600">
                        <CreditCardIcon className="h-3.5 w-3.5" />
                        {PAYMENT_LABELS[sale.paymentMethod] || sale.paymentMethod}
                      </span>
                      {sale.noCommission && (
                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-600">
                          sin comisión
                        </span>
                      )}
                    </div>
                    <span className="text-base font-bold text-gray-900">
                      {formatCOP(sale.total)}
                    </span>
                  </div>

                  {/* Cliente */}
                  <div className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600">
                    <UserIcon className="h-4 w-4 flex-none text-gray-400" />
                    <span className="truncate">
                      {sale.customer?.name || 'Consumidor final'}
                      {sale.customer?.document ? (
                        <span className="text-gray-400">
                          {' '}
                          · {sale.customer.document}
                        </span>
                      ) : null}
                      {sale.customer?.phone ? (
                        <span className="text-gray-400">
                          {' '}
                          · {sale.customer.phone}
                        </span>
                      ) : null}
                    </span>
                  </div>

                  {/* Servicios y productos */}
                  <div className="divide-y divide-gray-100 border-t border-gray-100">
                    {sale.services.map((it, i) => (
                      <LineItem
                        key={`s-${i}`}
                        icon={ScissorsIcon}
                        iconTone="text-green-500"
                        name={it.name}
                        qty={it.quantity}
                        price={it.price}
                        subtotal={it.subtotal}
                        commission={it.commission}
                        commissionTone="text-green-600"
                      />
                    ))}
                    {sale.products.map((it, i) => (
                      <LineItem
                        key={`p-${i}`}
                        icon={CubeIcon}
                        iconTone="text-blue-500"
                        name={it.name}
                        qty={it.quantity}
                        price={it.price}
                        subtotal={it.subtotal}
                        commission={it.commission}
                        commissionTone="text-blue-600"
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Summary({ label, value, tone = 'text-gray-900', plain = false }) {
  return (
    <div className="bg-white px-2 py-3">
      <p className="text-[10px] uppercase tracking-wide text-gray-400">{label}</p>
      <p
        className={`text-sm font-bold tabular-nums ${tone} ${plain ? '' : ''}`}
      >
        {value}
      </p>
    </div>
  );
}

function LineItem({
  icon: Icon,
  iconTone,
  name,
  qty,
  price,
  subtotal,
  commission,
  commissionTone,
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-2">
      <div className="flex min-w-0 items-center gap-2">
        <Icon className={`h-4 w-4 flex-none ${iconTone}`} />
        <div className="min-w-0">
          <p className="truncate text-sm text-gray-800">{name}</p>
          <p className="text-[11px] text-gray-400">
            {qty} × {formatCOP(price)}
          </p>
        </div>
      </div>
      <div className="flex-none text-right">
        <p className="text-sm font-semibold text-gray-900">
          {formatCOP(subtotal)}
        </p>
        {commission > 0 && (
          <p className={`text-[11px] font-medium ${commissionTone}`}>
            comisión {formatCOP(commission)}
          </p>
        )}
      </div>
    </div>
  );
}
