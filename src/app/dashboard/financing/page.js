'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import useLiveRefresh from '@/hooks/useLiveRefresh';
import {
  BanknotesIcon,
  BuildingLibraryIcon,
  XMarkIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import RoleGuard from '@/auth/roleGuard';
import { Roles } from '@/config/roles';
import { useToast } from '@/context/toastContext';
import { formatCOP, formatDateOnly, formatDateTime } from '@/lib/api/utils/utils';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import {
  getPendingDisbursements,
  getDisbursementHistory,
  registerDisbursement,
} from '@/lib/api/routes/financing';

const ALLOWED = [Roles.SUPER_ADMIN, Roles.ADMIN, Roles.COORDINADOR, Roles.CAJA];

const DISBURSE_METHODS = [
  { code: 'BANCOLOMBIA', label: 'Bancolombia' },
  { code: 'TRANSFERENCIA', label: 'Transferencia' },
  { code: 'DATAFONO', label: 'Datáfono' },
  { code: 'EFECTIVO', label: 'Efectivo' },
];

// Semáforo del plazo de desembolso: vencido (rojo), hoy/pronto (ámbar), futuro.
function ExpectedBadge({ expectedAt, overdue, daysLeft }) {
  if (!expectedAt) return <span className="text-gray-400">—</span>;
  const cls = overdue
    ? 'bg-red-50 text-red-700 ring-red-600/20'
    : daysLeft != null && daysLeft <= 2
      ? 'bg-amber-50 text-amber-700 ring-amber-600/20'
      : 'bg-gray-50 text-gray-600 ring-gray-500/20';
  const txt = overdue
    ? `Vencido (${formatDateOnly(expectedAt)})`
    : daysLeft === 0
      ? 'Hoy'
      : daysLeft === 1
        ? 'Mañana'
        : `En ${daysLeft} días`;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${cls}`}
    >
      {txt}
    </span>
  );
}

// Modal para registrar el giro de la entidad: neto = total − comisión.
function DisburseModal({ sale, onClose, onSaved }) {
  const toast = useToast();
  const [commission, setCommission] = useState('');
  const [method, setMethod] = useState('BANCOLOMBIA');
  const [paidAt, setPaidAt] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [reference, setReference] = useState('');
  const [saving, setSaving] = useState(false);

  const gross = Number(sale.gross) || 0;
  const commissionNum = Math.min(
    Math.max(Number(String(commission).replace(/[^\d]/g, '')) || 0, 0),
    gross,
  );
  const net = gross - commissionNum;

  const save = async () => {
    setSaving(true);
    try {
      await registerDisbursement(sale.id, {
        commission: commissionNum,
        method,
        paidAt,
        reference: reference.trim() || undefined,
      });
      toast.show({
        type: 'success',
        title: 'Desembolso registrado',
        message: `Entró ${formatCOP(net)} por ${sale.entity}.`,
      });
      onSaved();
      onClose();
    } catch (e) {
      toast.show({
        type: 'error',
        title: 'No se pudo registrar',
        message: e?.message || 'Intenta de nuevo.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Registrar desembolso
            </h3>
            <p className="text-sm text-gray-500">
              {sale.entity} · {sale.code}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-4 rounded-xl bg-gray-50 p-3 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Total de la venta</span>
            <span className="font-semibold text-gray-800">
              {formatCOP(gross)}
            </span>
          </div>
        </div>

        <label className="mb-1 block text-xs font-medium text-gray-600">
          Comisión que retuvo la entidad
        </label>
        <input
          inputMode="numeric"
          value={commission}
          onChange={(e) => setCommission(e.target.value)}
          placeholder="0"
          className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
        />
        <p className="mt-1 text-[11px] text-gray-400">
          Lo que te descontó {sale.entity}. Déjalo en 0 si te giraron el total.
        </p>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">
              Entró por
            </label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              {DISBURSE_METHODS.map((m) => (
                <option key={m.code} value={m.code}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">
              Fecha del giro
            </label>
            <input
              type="date"
              value={paidAt}
              onChange={(e) => setPaidAt(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>

        <label className="mb-1 mt-3 block text-xs font-medium text-gray-600">
          Referencia / comprobante (opcional)
        </label>
        <input
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          placeholder="N° de giro de la entidad"
          className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
        />

        <div className="mt-4 flex items-center justify-between rounded-xl bg-emerald-50 p-3">
          <span className="text-sm font-medium text-emerald-800">
            Neto que entra
          </span>
          <span className="text-lg font-bold text-emerald-700">
            {formatCOP(net)}
          </span>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={save} disabled={saving}>
            {saving ? 'Guardando…' : 'Registrar desembolso'}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function FinancingPage() {
  const [tab, setTab] = useState('pendientes');
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState({
    items: [],
    byEntity: [],
    total: 0,
    count: 0,
  });
  const [history, setHistory] = useState({ items: [], count: 0 });
  const [target, setTarget] = useState(null); // venta a desembolsar

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [p, h] = await Promise.all([
        getPendingDisbursements(),
        getDisbursementHistory(),
      ]);
      // Normaliza la forma: pase lo que pase (data vacía o con otra forma), los
      // arreglos SIEMPRE existen para no romper el render (.filter/.map).
      const pd = p?.data || {};
      setPending({
        items: Array.isArray(pd.items) ? pd.items : [],
        byEntity: Array.isArray(pd.byEntity) ? pd.byEntity : [],
        total: pd.total || 0,
        count: pd.count || 0,
      });
      const hd = h?.data || {};
      setHistory({
        items: Array.isArray(hd.items) ? hd.items : [],
        count: hd.count || 0,
      });
    } catch (_) {
      setPending({ items: [], byEntity: [], total: 0, count: 0 });
      setHistory({ items: [], count: 0 });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);
  useLiveRefresh(load);

  const overdueCount = useMemo(
    () => (pending.items || []).filter((i) => i.overdue).length,
    [pending.items],
  );

  return (
    <RoleGuard allowedRoles={ALLOWED}>
      <div className="w-full p-2 sm:p-4">
        {loading && <LoadingOverlay />}

        <div className="mb-5">
          <h1 className="flex items-center gap-2 text-2xl font-semibold text-gray-800">
            <BuildingLibraryIcon className="h-7 w-7 text-orange-500" />
            Desembolsos de financieras
          </h1>
          <p className="text-sm text-gray-500">
            Ventas pagadas con financieras (ADDI, Sistecrédito…). El dinero lo
            gira la entidad días después, menos su comisión. Registra aquí cada
            giro para que entre a tus ingresos.
          </p>
        </div>

        <div className="mb-5 flex gap-1 border-b border-gray-200">
          {[
            { id: 'pendientes', label: 'Por desembolsar' },
            { id: 'historial', label: 'Historial' },
          ].map((tb) => (
            <button
              key={tb.id}
              onClick={() => setTab(tb.id)}
              className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium transition ${
                tab === tb.id
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tb.label}
            </button>
          ))}
        </div>

        {tab === 'pendientes' && (
          <>
            <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                <p className="text-xs uppercase tracking-wide text-gray-400">
                  Total por desembolsar
                </p>
                <p className="mt-1 text-2xl font-bold text-gray-900">
                  {formatCOP(pending.total)}
                </p>
              </div>
              <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                <p className="text-xs uppercase tracking-wide text-gray-400">
                  Operaciones pendientes
                </p>
                <p className="mt-1 text-2xl font-bold text-gray-900">
                  {pending.count}
                </p>
              </div>
              <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                <p className="text-xs uppercase tracking-wide text-gray-400">
                  Con plazo vencido
                </p>
                <p className="mt-1 text-2xl font-bold text-red-600">
                  {overdueCount}
                </p>
              </div>
            </div>

            {pending.byEntity.length > 0 && (
              <div className="mb-4 flex flex-wrap gap-2">
                {pending.byEntity.map((e) => (
                  <span
                    key={e.entity}
                    className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-xs text-gray-600 shadow-sm"
                  >
                    <span className="font-semibold text-gray-800">
                      {e.entity}
                    </span>
                    {formatCOP(e.total)} · {e.count}
                  </span>
                ))}
              </div>
            )}

            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <div className="hidden overflow-x-auto md:block">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50 text-left text-[11px] uppercase tracking-wider text-gray-400">
                    <tr>
                      <th className="px-5 py-3">Factura</th>
                      <th className="px-5 py-3">Entidad</th>
                      <th className="px-5 py-3">Cliente</th>
                      <th className="px-5 py-3">Venta</th>
                      <th className="px-5 py-3">Giro estimado</th>
                      <th className="px-5 py-3 text-right">Total</th>
                      <th className="px-5 py-3 text-center">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {!loading && pending.items.length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-5 py-4">
                          <EmptyState
                            icon={BanknotesIcon}
                            title="No hay desembolsos pendientes"
                            subtitle="Cuando vendas con una financiera (ADDI, Sistecrédito…), aparecerá aquí hasta que registres el giro."
                          />
                        </td>
                      </tr>
                    )}
                    {pending.items.map((r) => (
                      <tr key={r.id} className="hover:bg-orange-50">
                        <td className="px-5 py-3 font-medium text-gray-700 whitespace-nowrap">
                          {r.code}
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap">
                          <span className="font-medium text-gray-800">
                            {r.entity}
                          </span>
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap text-gray-600">
                          {r.customerName || 'Consumidor final'}
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap text-gray-500">
                          {formatDateOnly(r.saleDate)}
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap">
                          <ExpectedBadge
                            expectedAt={r.expectedAt}
                            overdue={r.overdue}
                            daysLeft={r.daysLeft}
                          />
                        </td>
                        <td className="px-5 py-3 text-right whitespace-nowrap font-bold text-gray-900">
                          {formatCOP(r.gross)}
                        </td>
                        <td className="px-5 py-3 text-center whitespace-nowrap">
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => setTarget(r)}
                          >
                            Registrar giro
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Tarjetas (móvil) */}
              <div className="divide-y divide-gray-100 md:hidden">
                {!loading && pending.items.length === 0 && (
                  <div className="px-4 py-6">
                    <EmptyState
                      icon={BanknotesIcon}
                      title="No hay desembolsos pendientes"
                      subtitle="Cuando vendas con una financiera (ADDI, Sistecrédito…), aparecerá aquí hasta que registres el giro."
                    />
                  </div>
                )}
                {pending.items.map((r) => (
                  <div key={r.id} className="px-4 py-4">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold text-gray-800">
                        {r.code}
                      </span>
                      <span className="font-bold text-gray-900">
                        {formatCOP(r.gross)}
                      </span>
                    </div>
                    <div className="mt-1 text-sm text-gray-700">{r.entity}</div>
                    <div className="mt-0.5 text-xs text-gray-500">
                      {r.customerName || 'Consumidor final'} ·{' '}
                      {formatDateOnly(r.saleDate)}
                    </div>
                    <div className="mt-2">
                      <ExpectedBadge
                        expectedAt={r.expectedAt}
                        overdue={r.overdue}
                        daysLeft={r.daysLeft}
                      />
                    </div>
                    <div className="mt-3">
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => setTarget(r)}
                      >
                        Registrar giro
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {tab === 'historial' && (
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50 text-left text-[11px] uppercase tracking-wider text-gray-400">
                  <tr>
                    <th className="px-5 py-3">Fecha giro</th>
                    <th className="px-5 py-3">Factura</th>
                    <th className="px-5 py-3">Entidad</th>
                    <th className="px-5 py-3">Cliente</th>
                    <th className="px-5 py-3 text-right">Total</th>
                    <th className="px-5 py-3 text-right">Comisión</th>
                    <th className="px-5 py-3 text-right">Neto</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {!loading && history.items.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-5 py-4">
                        <EmptyState
                          icon={ClockIcon}
                          title="Aún no hay desembolsos registrados"
                          subtitle="Cuando registres el giro de una financiera, quedará aquí el historial."
                        />
                      </td>
                    </tr>
                  )}
                  {history.items.map((r) => (
                    <tr key={r.id} className="hover:bg-orange-50">
                      <td className="px-5 py-3 whitespace-nowrap text-gray-500">
                        {formatDateTime(r.disbursedAt)}
                      </td>
                      <td className="px-5 py-3 whitespace-nowrap font-medium text-gray-700">
                        {r.code}
                      </td>
                      <td className="px-5 py-3 whitespace-nowrap text-gray-800">
                        {r.entity}
                      </td>
                      <td className="px-5 py-3 whitespace-nowrap text-gray-600">
                        {r.customerName || 'Consumidor final'}
                      </td>
                      <td className="px-5 py-3 text-right whitespace-nowrap text-gray-600">
                        {formatCOP(r.gross)}
                      </td>
                      <td className="px-5 py-3 text-right whitespace-nowrap text-red-600">
                        {r.commission ? `− ${formatCOP(r.commission)}` : '—'}
                      </td>
                      <td className="px-5 py-3 text-right whitespace-nowrap font-bold text-emerald-600">
                        {formatCOP(r.net)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Tarjetas (móvil) */}
            <div className="divide-y divide-gray-100 md:hidden">
              {!loading && history.items.length === 0 && (
                <div className="px-4 py-6">
                  <EmptyState
                    icon={ClockIcon}
                    title="Aún no hay desembolsos registrados"
                    subtitle="Cuando registres el giro de una financiera, quedará aquí el historial."
                  />
                </div>
              )}
              {history.items.map((r) => (
                <div key={r.id} className="px-4 py-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-gray-800">{r.code}</span>
                    <span className="font-bold text-emerald-600">
                      {formatCOP(r.net)}
                    </span>
                  </div>
                  <div className="mt-1 text-sm text-gray-700">{r.entity}</div>
                  <div className="mt-0.5 text-xs text-gray-500">
                    {r.customerName || 'Consumidor final'} ·{' '}
                    {formatDateTime(r.disbursedAt)}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                    <span>Total {formatCOP(r.gross)}</span>
                    <span className="text-red-600">
                      Comisión{' '}
                      {r.commission ? `− ${formatCOP(r.commission)}` : '—'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {target && (
          <DisburseModal
            sale={target}
            onClose={() => setTarget(null)}
            onSaved={load}
          />
        )}
      </div>
    </RoleGuard>
  );
}
