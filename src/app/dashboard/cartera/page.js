'use client';

import { useCallback, useEffect, useState } from 'react';
import useLiveRefresh from "@/hooks/useLiveRefresh";
import useTerms from '@/hooks/useTerms';
import {
  CreditCardIcon,
  MagnifyingGlassIcon,
  BanknotesIcon,
  BellAlertIcon,
} from '@heroicons/react/24/outline';
import RoleGuard from '@/auth/roleGuard';
import { Roles, ALL_EXCEPT_BARBER } from '@/config/roles';
import {
  getReceivables,
  getPaymentsHistory,
  getCreditsHistory,
  getSaleById,
  getSalePayments,
  deleteSale,
  sendCreditReminder,
  SALES_CHANGED_EVENT,
} from '@/lib/api/routes/sales';
import { useAuth } from '@/context/authContext';
import { useToast } from '@/context/toastContext';
import { useLocalScope } from '@/context/localScopeContext';
import { formatCOP, formatDateOnly, formatDateTime } from '@/lib/api/utils/utils';
import Button from '@/components/ui/Button';
import StatusBadge from '@/components/ui/StatusBadge';
import EmptyState from '@/components/ui/EmptyState';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import AbonoModal from '@/components/cartera/AbonoModal';
import SaleDetailModal from '@/components/dashboard/sales/SaleDetailModal';
import ConfirmDeleteModal from '@/components/dashboard/tables/segments/confirmDeleteModal';

// Botón "Recordar ahora": envía al cliente el recordatorio de pago por correo.
// Si el cliente no tiene correo, se ve atenuado pero sigue clickeable para
// explicar por qué no se puede enviar.
function RemindButton({ row, busy, onClick }) {
  const noEmail = !row.hasEmail;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick(row);
      }}
      disabled={busy}
      title={
        noEmail
          ? 'El cliente no tiene correo registrado'
          : 'Enviar recordatorio de pago por correo'
      }
      className={`inline-flex items-center justify-center rounded-lg border px-2 py-1.5 transition ${
        noEmail
          ? 'cursor-not-allowed border-gray-200 text-gray-300'
          : 'border-orange-200 text-orange-600 hover:bg-orange-50'
      } ${busy ? 'opacity-60' : ''}`}
    >
      <BellAlertIcon className="h-4 w-4" />
    </button>
  );
}

// Semáforo de mora por días de vencimiento.
function OverdueBadge({ days, dueDate }) {
  if (!dueDate) return <span className="text-gray-400">—</span>;
  if (days <= 0)
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
        Al día
      </span>
    );
  const cls =
    days > 30
      ? 'bg-red-50 text-red-700 ring-red-600/20'
      : days > 8
        ? 'bg-amber-50 text-amber-700 ring-amber-600/20'
        : 'bg-orange-50 text-orange-700 ring-orange-600/20';
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${cls}`}
    >
      {days} {days === 1 ? 'día' : 'días'} de mora
    </span>
  );
}

export default function CarteraPage() {
  const auth = useAuth();
  const usuario = auth?.usuario;
  const toast = useToast();
  // Vocabulario segun la vertical (Cliente -> Paciente, etc.).
  const t = useTerms();
  const { activeLocal } = useLocalScope();
  const [remindingId, setRemindingId] = useState(null);
  const [tab, setTab] = useState('por_cobrar');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ totalSaldo: 0, count: 0, rows: [] });
  const [credits, setCredits] = useState({
    count: 0,
    pendiente: 0,
    cobrado: 0,
    rows: [],
  });
  const [history, setHistory] = useState({ total: 0, count: 0, rows: [] });
  const [search, setSearch] = useState('');
  const [abonoSale, setAbonoSale] = useState(null);
  // Detalle completo de la venta (ver toda la compra + abonos + acciones).
  const [detail, setDetail] = useState(null); // { ...sale, _credit }
  const [detailLoading, setDetailLoading] = useState(false);
  const [confirmDel, setConfirmDel] = useState(null); // venta a eliminar
  const [deleting, setDeleting] = useState(false);

  // Abre el detalle de una venta: trae la compra completa + sus abonos/saldo.
  const openDetail = useCallback(async (row) => {
    setDetailLoading(true);
    try {
      const [sRes, pRes] = await Promise.all([
        getSaleById(row.id),
        getSalePayments(row.id),
      ]);
      const sale = sRes?.data || sRes;
      const pay = pRes?.data || {};
      setDetail({
        ...sale,
        _credit: {
          total: pay.total ?? row.total,
          paid: pay.paid ?? row.paid ?? 0,
          saldo: pay.saldo ?? row.saldo ?? 0,
          dueDate: pay.dueDate ?? row.dueDate,
          overdueDays: row.overdueDays || 0,
          payments: pay.payments || [],
          // Plan de crédito por cuotas (si la venta lo tiene).
          credit: pay.credit || null,
          goodsTotal: pay.goodsTotal,
          interestAmount: pay.interestAmount,
        },
      });
    } catch (_) {
      // Si falla el detalle, al menos abre el abono para no bloquear.
      setAbonoSale(row);
    } finally {
      setDetailLoading(false);
    }
  }, []);

  const handleDelete = async () => {
    if (!confirmDel) return;
    setDeleting(true);
    try {
      await deleteSale(confirmDel.id);
      setConfirmDel(null);
      setDetail(null);
      await load();
    } catch (_) {
      /* el backend ya responde el error; se mantiene abierto */
    } finally {
      setDeleting(false);
    }
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const scope = activeLocal ? { localId: activeLocal } : {};
      const [rec, cred, hist] = await Promise.all([
        getReceivables(scope),
        getCreditsHistory(scope),
        getPaymentsHistory(scope),
      ]);
      setData(rec?.data || { totalSaldo: 0, count: 0, rows: [] });
      setCredits(
        cred?.data || { count: 0, pendiente: 0, cobrado: 0, rows: [] },
      );
      setHistory(hist?.data || { total: 0, count: 0, rows: [] });
    } catch (_) {
      setData({ totalSaldo: 0, count: 0, rows: [] });
      setCredits({ count: 0, pendiente: 0, cobrado: 0, rows: [] });
      setHistory({ total: 0, count: 0, rows: [] });
    } finally {
      setLoading(false);
    }
  }, [activeLocal]);

  useEffect(() => {
    load();
    // Tiempo real: una venta fiada nueva o un abono refrescan la cartera sola.
    const onChange = () => load();
    window.addEventListener(SALES_CHANGED_EVENT, onChange);
    window.addEventListener('focus', onChange);
    return () => {
      window.removeEventListener(SALES_CHANGED_EVENT, onChange);
      window.removeEventListener('focus', onChange);
    };
  }, [load]);

  // Datos en vivo: refresca al volver a la pestana/foco y cada 20s.
  useLiveRefresh(load);

  // "Recordar ahora": envía el correo al cliente al instante.
  const handleRemind = useCallback(
    async (row) => {
      if (!row?.hasEmail) {
        toast.show({
          type: 'warning',
          title: 'Sin correo',
          message:
            'Este cliente no tiene correo registrado. Agrégaselo en su ficha para enviarle el recordatorio.',
        });
        return;
      }
      setRemindingId(row.id);
      try {
        const res = await sendCreditReminder(row.id);
        toast.show({
          type: 'success',
          title: 'Recordatorio enviado',
          message:
            res?.message || 'El cliente recibió el recordatorio de pago.',
        });
        load();
      } catch (e) {
        toast.show({
          type: 'error',
          title: 'No se pudo enviar',
          message:
            e?.message || 'Revisa la configuración de correo del negocio.',
        });
      } finally {
        setRemindingId(null);
      }
    },
    [toast, load],
  );

  const rows = data.rows.filter((r) => {
    const t = search.trim().toLowerCase();
    if (!t) return true;
    return (
      r.code?.toLowerCase().includes(t) ||
      r.customer?.name?.toLowerCase().includes(t) ||
      r.customer?.document?.includes(t)
    );
  });

  const overdueTotal = data.rows
    .filter((r) => r.overdueDays > 0)
    .reduce((a, r) => a + r.saldo, 0);

  return (
    <RoleGuard allowedRoles={ALL_EXCEPT_BARBER}>
      <div className="w-full p-2 sm:p-4">
        {loading && <LoadingOverlay />}

        <div className="mb-5">
          <h1 className="flex items-center gap-2 text-2xl font-semibold text-gray-800">
            <CreditCardIcon className="h-7 w-7 text-orange-500" />
            Créditos
          </h1>
          <p className="text-sm text-gray-500">
            Ventas a crédito (fiado) con saldo pendiente. Registra abonos y
            controla la mora.
          </p>
        </div>

        {/* Pestañas */}
        <div className="mb-5 flex gap-1 border-b border-gray-200">
          {[
            { id: 'por_cobrar', label: 'Por cobrar' },
            { id: 'creditos', label: 'Todos los créditos' },
            { id: 'historial', label: 'Historial de abonos' },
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

        {tab === 'por_cobrar' && (
          <>
        {/* Resumen */}
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <p className="text-xs uppercase tracking-wide text-gray-400">
              Total por cobrar
            </p>
            <p className="mt-1 text-2xl font-bold text-gray-900">
              {formatCOP(data.totalSaldo)}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <p className="text-xs uppercase tracking-wide text-gray-400">
              Cuentas abiertas
            </p>
            <p className="mt-1 text-2xl font-bold text-gray-900">
              {data.count}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <p className="text-xs uppercase tracking-wide text-gray-400">
              En mora
            </p>
            <p className="mt-1 text-2xl font-bold text-red-600">
              {formatCOP(overdueTotal)}
            </p>
          </div>
        </div>

        {/* Buscador */}
        <div className="mb-3 relative max-w-sm">
          <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por cliente, documento o factura…"
            className="w-full rounded-xl border border-gray-200 bg-white py-2 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>

        {/* Tabla */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="hidden overflow-x-auto md:block">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 text-left text-[11px] uppercase tracking-wider text-gray-400">
                <tr>
                  <th className="px-5 py-3">Factura</th>
                  <th className="px-5 py-3">{t.customer}</th>
                  <th className="px-5 py-3">Fecha</th>
                  <th className="px-5 py-3">Vence</th>
                  <th className="px-5 py-3">Estado</th>
                  <th className="px-5 py-3 text-right">Total</th>
                  <th className="px-5 py-3 text-right">Abonado</th>
                  <th className="px-5 py-3 text-right">Saldo</th>
                  <th className="px-5 py-3 text-center">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {!loading && rows.length === 0 && (
                  <tr>
                    <td colSpan={9} className="px-5 py-4">
                      <EmptyState
                        icon={BanknotesIcon}
                        title="No hay cuentas por cobrar"
                        subtitle="Cuando hagas una venta a crédito (fiado), aparecerá aquí."
                      />
                    </td>
                  </tr>
                )}
                {rows.map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => openDetail(r)}
                    className="cursor-pointer hover:bg-orange-50"
                  >
                    <td className="px-5 py-3 font-medium text-gray-700 whitespace-nowrap">
                      {r.code}
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      {r.customer?.name || 'Consumidor final'}
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap text-gray-500">
                      {formatDateOnly(r.saleDate)}
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap text-gray-500">
                      {r.dueDate ? formatDateOnly(r.dueDate) : '—'}
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      <OverdueBadge days={r.overdueDays} dueDate={r.dueDate} />
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap text-gray-600">
                      {formatCOP(r.total)}
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap text-emerald-600">
                      {formatCOP(r.paid)}
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap font-bold text-gray-900">
                      {formatCOP(r.saldo)}
                    </td>
                    <td className="px-5 py-3 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-2">
                        <RemindButton
                          row={r}
                          busy={remindingId === r.id}
                          onClick={handleRemind}
                        />
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={(e) => {
                            e.stopPropagation();
                            setAbonoSale(r);
                          }}
                        >
                          Abonar
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Tarjetas (móvil) */}
          <div className="divide-y divide-gray-100 md:hidden">
            {!loading && rows.length === 0 && (
              <div className="px-4 py-6">
                <EmptyState
                  icon={BanknotesIcon}
                  title="No hay cuentas por cobrar"
                  subtitle="Cuando hagas una venta a crédito (fiado), aparecerá aquí."
                />
              </div>
            )}
            {rows.map((r) => (
              <div
                key={r.id}
                onClick={() => openDetail(r)}
                className="cursor-pointer px-4 py-4 hover:bg-orange-50/40"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-semibold text-gray-800">{r.code}</span>
                  <span className="text-right">
                    <span className="block text-[11px] uppercase text-gray-400">
                      Saldo
                    </span>
                    <span className="font-bold text-gray-900">
                      {formatCOP(r.saldo)}
                    </span>
                  </span>
                </div>
                <div className="mt-1 text-sm text-gray-600">
                  {r.customer?.name || 'Consumidor final'}
                </div>
                <div className="mt-2">
                  <OverdueBadge days={r.overdueDays} dueDate={r.dueDate} />
                </div>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                  <span>Total {formatCOP(r.total)}</span>
                  <span className="text-emerald-600">
                    Abonado {formatCOP(r.paid)}
                  </span>
                  <span>
                    Vence {r.dueDate ? formatDateOnly(r.dueDate) : '—'}
                  </span>
                </div>
                <div
                  className="mt-3 flex items-center gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <RemindButton
                    row={r}
                    busy={remindingId === r.id}
                    onClick={handleRemind}
                  />
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={(e) => {
                      e.stopPropagation();
                      setAbonoSale(r);
                    }}
                  >
                    Abonar
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
          </>
        )}

        {tab === 'creditos' && (
          <>
            <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                <p className="text-xs uppercase tracking-wide text-gray-400">
                  Créditos realizados
                </p>
                <p className="mt-1 text-2xl font-bold text-gray-900">
                  {credits.count}
                </p>
              </div>
              <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                <p className="text-xs uppercase tracking-wide text-gray-400">
                  Pendiente por cobrar
                </p>
                <p className="mt-1 text-2xl font-bold text-orange-700">
                  {formatCOP(credits.pendiente)}
                </p>
              </div>
              <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                <p className="text-xs uppercase tracking-wide text-gray-400">
                  Total abonado
                </p>
                <p className="mt-1 text-2xl font-bold text-emerald-600">
                  {formatCOP(credits.cobrado)}
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50 text-left text-[11px] uppercase tracking-wider text-gray-400">
                    <tr>
                      <th className="px-5 py-3">Factura</th>
                      <th className="px-5 py-3">{t.customer}</th>
                      <th className="px-5 py-3">Fecha</th>
                      <th className="px-5 py-3">Vence</th>
                      <th className="px-5 py-3">Estado</th>
                      <th className="px-5 py-3 text-right">Total</th>
                      <th className="px-5 py-3 text-right">Abonado</th>
                      <th className="px-5 py-3 text-right">Saldo</th>
                      <th className="px-5 py-3 text-center">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {!loading && credits.rows.length === 0 && (
                      <tr>
                        <td colSpan={9} className="px-5 py-4">
                          <EmptyState
                            icon={CreditCardIcon}
                            title="Aún no hay créditos"
                            subtitle="Las ventas con pago 'Crédito / Fiado' aparecerán aquí, activas o pagadas."
                          />
                        </td>
                      </tr>
                    )}
                    {credits.rows.map((r) => (
                      <tr
                        key={r.id}
                        onClick={() => openDetail(r)}
                        className="cursor-pointer hover:bg-orange-50"
                      >
                        <td className="px-5 py-3 font-medium text-gray-700 whitespace-nowrap">
                          {r.code}
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap">
                          {r.customer?.name || 'Consumidor final'}
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap text-gray-500">
                          {formatDateOnly(r.saleDate)}
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap text-gray-500">
                          {r.dueDate ? formatDateOnly(r.dueDate) : '—'}
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap">
                          {r.status === 'PAGADA' ? (
                            <StatusBadge status="PAGADA" />
                          ) : r.overdueDays > 0 ? (
                            <OverdueBadge
                              days={r.overdueDays}
                              dueDate={r.dueDate}
                            />
                          ) : (
                            <StatusBadge status="PENDIENTE" />
                          )}
                        </td>
                        <td className="px-5 py-3 text-right whitespace-nowrap text-gray-600">
                          {formatCOP(r.total)}
                        </td>
                        <td className="px-5 py-3 text-right whitespace-nowrap text-emerald-600">
                          {formatCOP(r.paid)}
                        </td>
                        <td className="px-5 py-3 text-right whitespace-nowrap font-bold text-gray-900">
                          {formatCOP(r.saldo)}
                        </td>
                        <td className="px-5 py-3 text-center whitespace-nowrap">
                          <Button
                            size="sm"
                            variant={r.status === 'PAGADA' ? 'secondary' : 'primary'}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (r.status === 'PAGADA') openDetail(r);
                              else setAbonoSale(r);
                            }}
                          >
                            {r.status === 'PAGADA' ? 'Ver' : 'Abonar'}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {tab === 'historial' && (
          <>
            <div className="mb-5 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
              <p className="text-xs uppercase tracking-wide text-gray-400">
                Total abonado (últimos movimientos)
              </p>
              <p className="mt-1 text-2xl font-bold text-emerald-600">
                {formatCOP(history.total)}
              </p>
            </div>
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50 text-left text-[11px] uppercase tracking-wider text-gray-400">
                    <tr>
                      <th className="px-5 py-3">Fecha</th>
                      <th className="px-5 py-3">Factura</th>
                      <th className="px-5 py-3">{t.customer}</th>
                      <th className="px-5 py-3">Método</th>
                      <th className="px-5 py-3">Registró</th>
                      <th className="px-5 py-3 text-right">Abono</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {!loading && history.rows.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-5 py-4">
                          <EmptyState
                            icon={BanknotesIcon}
                            title="Aún no hay abonos"
                            subtitle="Cuando registres un abono en una cuenta por cobrar, quedará aquí el historial."
                          />
                        </td>
                      </tr>
                    )}
                    {history.rows.map((p) => (
                      <tr key={p.id} className="hover:bg-orange-50">
                        <td className="px-5 py-3 whitespace-nowrap text-gray-500">
                          {formatDateTime(p.paidAt)}
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap font-medium text-gray-700">
                          {p.code}
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap">
                          {p.customer}
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap text-gray-500">
                          {p.method}
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap text-gray-500">
                          {p.registeredBy || '—'}
                        </td>
                        <td className="px-5 py-3 text-right whitespace-nowrap font-bold text-emerald-600">
                          {formatCOP(p.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {detailLoading && <LoadingOverlay />}

        {detail && (
          <SaleDetailModal
            sale={detail}
            usuario={usuario}
            credit={detail._credit}
            onClose={() => setDetail(null)}
            onAbonar={(s) => {
              setDetail(null);
              setAbonoSale(s);
            }}
            // Eliminar solo para SUPER_ADMIN (igual que el backend).
            onDelete={
              usuario?.role === 'SUPER_ADMIN'
                ? (s) => setConfirmDel(s)
                : undefined
            }
          />
        )}

        {abonoSale && (
          <AbonoModal
            sale={abonoSale}
            onClose={() => setAbonoSale(null)}
            onSaved={() => load()}
            // Eliminar el crédito: solo el dueño (igual que el backend/UI).
            canDelete={usuario?.role === 'SUPER_ADMIN'}
            onDelete={(s) => {
              setAbonoSale(null);
              setConfirmDel(s);
            }}
          />
        )}

        {confirmDel && (
          <ConfirmDeleteModal
            show={!!confirmDel}
            setShow={(v) => !v && setConfirmDel(null)}
            type="venta"
            name={confirmDel.code}
            onConfirm={handleDelete}
            loading={deleting}
          />
        )}
      </div>
    </RoleGuard>
  );
}
