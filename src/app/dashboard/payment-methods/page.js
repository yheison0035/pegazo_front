'use client';

import { useCallback, useEffect, useState } from 'react';
import useLiveRefresh from '@/hooks/useLiveRefresh';
import {
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  XMarkIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';
import RoleGuard from '@/auth/roleGuard';
import { Roles } from '@/config/roles';
import { useAuth } from '@/context/authContext';
import Button from '@/components/ui/Button';
import TableActionButton from '@/components/ui/TableActionButton';
import AlertModal from '@/components/dashboard/modals/alertModal';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import {
  getPaymentMethodCatalog,
  createPaymentMethod,
  updatePaymentMethod,
  deletePaymentMethod,
} from '@/lib/api/routes/paymentMethods';

// Comportamientos base (enum). Definen la lógica: Efectivo mueve caja,
// Crédito marca fiado, el resto va como pago normal.
const BEHAVIORS = [
  { code: 'EFECTIVO', label: 'Efectivo (mueve la caja)' },
  { code: 'TRANSFERENCIA', label: 'Transferencia (banco)' },
  { code: 'BANCOLOMBIA', label: 'Bancolombia (banco)' },
  { code: 'DATAFONO', label: 'Datáfono / tarjeta' },
  { code: 'FINANCIERA', label: 'Financiera (ADDI, Sistecrédito, Brilla…)' },
  { code: 'ADDI', label: 'Addi' },
  { code: 'CREDITO', label: 'Crédito (fiado)' },
];
const BEHAVIOR_LABEL = Object.fromEntries(
  BEHAVIORS.map((b) => [b.code, b.label]),
);

export default function PaymentMethodsPage() {
  const { usuario } = useAuth();
  // Solo tiene sentido hablar de los pagos de la tienda online si la empresa la tiene.
  const hasOnlineStore = !!(
    usuario?.company?.websiteEnabled && usuario?.company?.domain
  );
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [alert, setAlert] = useState({});
  const [editing, setEditing] = useState(null); // {id?, name, code}
  const [confirmDel, setConfirmDel] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getPaymentMethodCatalog();
      setRows(res?.data || []);
    } catch (e) {
      setAlert({ type: 'error', message: e.message || 'No se pudo cargar.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useLiveRefresh(load);

  const save = async () => {
    const name = (editing?.name || '').trim();
    if (!name || !editing.code) return;
    // El plazo de desembolso solo aplica a entidades de financiación.
    const isFin = editing.code === 'FINANCIERA' || editing.code === 'ADDI';
    const financingDays = isFin
      ? editing.financingDays === '' || editing.financingDays == null
        ? null
        : Number(editing.financingDays)
      : null;
    setBusy(true);
    try {
      if (editing.id)
        await updatePaymentMethod(editing.id, {
          name,
          code: editing.code,
          financingDays,
        });
      else
        await createPaymentMethod({ name, code: editing.code, financingDays });
      setEditing(null);
      load();
    } catch (e) {
      setAlert({ type: 'error', message: e.message || 'No se pudo guardar.' });
    } finally {
      setBusy(false);
    }
  };

  const doDelete = async () => {
    setBusy(true);
    try {
      await deletePaymentMethod(confirmDel.id);
      setConfirmDel(null);
      load();
    } catch (e) {
      setAlert({ type: 'error', message: e.message || 'No se pudo eliminar.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <RoleGuard allowedRoles={[Roles.SUPER_ADMIN, Roles.ADMIN]}>
      <div className="relative mx-auto w-full max-w-2xl p-4">
        <LoadingOverlay show={loading} text="Cargando..." />

        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-gray-800">
              Medios de pago en caja
            </h1>
            <p className="text-sm text-gray-500">
              Los medios que aparecen al cobrar una venta (efectivo, tarjeta,
              Nequi, Daviplata…).
              {hasOnlineStore
                ? ' No son los de la tienda online, que se configuran en Tienda online → Pagos.'
                : ''}
            </p>
          </div>
          <Button
            variant="primary"
            icon={PlusIcon}
            onClick={() => setEditing({ name: '', code: 'TRANSFERENCIA' })}
          >
            Nuevo método
          </Button>
        </div>

        <div className="hidden overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm md:block">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/60 text-left text-xs uppercase tracking-wide text-gray-500">
                <th className="px-4 py-3">Método</th>
                <th className="px-4 py-3">Se comporta como</th>
                <th className="px-4 py-3 text-right">Ventas</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {rows.map((r) => (
                <tr key={r.id} className="text-gray-700">
                  <td className="px-4 py-3 font-medium text-gray-800">
                    {r.name}
                    {!r.isBase && (
                      <span className="ml-2 rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-orange-600">
                        Personalizado
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {BEHAVIOR_LABEL[r.code] || r.code}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-500">
                    {r.usageCount}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <TableActionButton
                        icon={PencilSquareIcon}
                        label="Editar"
                        variant="edit"
                        disabled={busy}
                        onClick={() =>
                          setEditing({
                            id: r.id,
                            name: r.name,
                            code: r.code,
                            financingDays: r.financingDays ?? '',
                          })
                        }
                      />
                      <TableActionButton
                        icon={TrashIcon}
                        label="Eliminar"
                        variant="delete"
                        disabled={busy}
                        onClick={() => setConfirmDel(r)}
                      />
                    </div>
                  </td>
                </tr>
              ))}
              {!rows.length && !loading && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-gray-400">
                    <div className="flex flex-col items-center gap-3">
                      <span className="text-gray-400">
                        Aún no hay métodos de pago.
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({ name: '', code: 'TRANSFERENCIA' })
                        }
                        className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
                      >
                        Crear el primero
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Tarjetas (móvil) */}
        <div className="divide-y divide-gray-50 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm md:hidden">
          {rows.map((r) => (
            <div key={r.id} className="px-4 py-4">
              <div className="flex items-center gap-2">
                <span className="font-medium text-gray-800">{r.name}</span>
                {!r.isBase && (
                  <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-orange-600">
                    Personalizado
                  </span>
                )}
              </div>
              <div className="mt-1 text-xs text-gray-500">
                Se comporta como: {BEHAVIOR_LABEL[r.code] || r.code}
              </div>
              <div className="mt-0.5 text-xs text-gray-400">
                {r.usageCount} venta(s)
              </div>
              <div className="mt-3 flex items-center gap-1.5">
                <TableActionButton
                  icon={PencilSquareIcon}
                  label="Editar"
                  variant="edit"
                  disabled={busy}
                  onClick={() =>
                    setEditing({
                      id: r.id,
                      name: r.name,
                      code: r.code,
                      financingDays: r.financingDays ?? '',
                    })
                  }
                />
                <TableActionButton
                  icon={TrashIcon}
                  label="Eliminar"
                  variant="delete"
                  disabled={busy}
                  onClick={() => setConfirmDel(r)}
                />
              </div>
            </div>
          ))}
          {!rows.length && !loading && (
            <div className="px-4 py-8 text-center">
              <div className="flex flex-col items-center gap-3">
                <span className="text-gray-400">
                  Aún no hay métodos de pago.
                </span>
                <button
                  type="button"
                  onClick={() => setEditing({ name: '', code: 'TRANSFERENCIA' })}
                  className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
                >
                  Crear el primero
                </button>
              </div>
            </div>
          )}
        </div>

        {editing && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setEditing(null)}
          >
            <div
              className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-800">
                  {editing.id ? 'Editar método' : 'Nuevo método'}
                </h2>
                <button
                  onClick={() => setEditing(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="h-5 w-5" />
                </button>
              </div>
              <label className="mb-1 block text-xs font-semibold text-gray-600">
                Nombre
              </label>
              <input
                autoFocus
                value={editing.name}
                onChange={(e) =>
                  setEditing({ ...editing, name: e.target.value.toUpperCase() })
                }
                placeholder="EJ: NEQUI, DAVIPLATA, QR…"
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm uppercase focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
              />
              <label className="mb-1 mt-4 block text-xs font-semibold text-gray-600">
                ¿Cómo se comporta?
              </label>
              <select
                value={editing.code}
                onChange={(e) => setEditing({ ...editing, code: e.target.value })}
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
              >
                {BEHAVIORS.map((b) => (
                  <option key={b.code} value={b.code}>
                    {b.label}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-[11px] text-gray-400">
                Define la lógica: Efectivo entra a la caja, Crédito marca el fiado,
                Financiera queda por desembolsar (ADDI/Sistecrédito giran después,
                menos comisión), los demás cuentan como pago recibido.
              </p>

              {(editing.code === 'FINANCIERA' || editing.code === 'ADDI') && (
                <div className="mt-4">
                  <label className="mb-1 block text-xs font-semibold text-gray-600">
                    Plazo de desembolso (días)
                  </label>
                  <input
                    inputMode="numeric"
                    value={editing.financingDays ?? ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        financingDays: e.target.value.replace(/[^\d]/g, ''),
                      })
                    }
                    placeholder="Usa el plazo general del negocio"
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                  />
                  <p className="mt-1 text-[11px] text-gray-400">
                    En cuántos días gira esta entidad (ej. ADDI 8, Sistecrédito
                    15). Déjalo vacío para usar el plazo general del negocio.
                  </p>
                </div>
              )}

              <div className="mt-5 flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setEditing(null)}>
                  Cancelar
                </Button>
                <Button
                  variant="primary"
                  icon={CheckCircleIcon}
                  onClick={save}
                  loading={busy}
                >
                  Guardar
                </Button>
              </div>
            </div>
          </div>
        )}

        {confirmDel && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setConfirmDel(null)}
          >
            <div
              className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-lg font-bold text-gray-800">Eliminar método</h2>
              <p className="mt-2 text-sm text-gray-600">
                ¿Eliminar <b>{confirmDel.name}</b>? Dejará de aparecer al cobrar.
                {confirmDel.usageCount > 0 && (
                  <>
                    {' '}
                    Las {confirmDel.usageCount} venta(s) que lo usaron se conservan.
                  </>
                )}
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setConfirmDel(null)}>
                  Cancelar
                </Button>
                <Button variant="danger" onClick={doDelete} loading={busy}>
                  Eliminar
                </Button>
              </div>
            </div>
          </div>
        )}

        <AlertModal
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert({})}
        />
      </div>
    </RoleGuard>
  );
}
