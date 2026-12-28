'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  XMarkIcon,
  MoonIcon,
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '@/context/authContext';
import { useToast } from '@/context/toastContext';
import usePermissions from '@/hooks/usePermissions';
import useLiveRefresh from '@/hooks/useLiveRefresh';
import ConfirmModal from '@/components/ui/ConfirmModal';
import ConfirmClientButton from '@/components/appointments/ConfirmClientButton';
import PushWhatsappMenu from '@/components/appointments/PushWhatsappMenu';
import {
  getAppointmentsMonth,
  deleteAppointment,
  setAppointmentStatus,
} from '@/lib/api/routes/appointments';
import {
  getMyRestDays,
  getRestDaysOverview,
} from '@/lib/api/routes/restDays';

const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];
const WD = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

// Colores por estado de la cita.
const STATUS = {
  PENDIENTE: { dot: 'bg-amber-400', chip: 'border-l-amber-400', label: 'Pendiente' },
  CONFIRMADA: { dot: 'bg-blue-500', chip: 'border-l-blue-500', label: 'Confirmada' },
  EN_PROCESO: { dot: 'bg-indigo-500', chip: 'border-l-indigo-500', label: 'En proceso' },
  COMPLETADA: { dot: 'bg-emerald-500', chip: 'border-l-emerald-500', label: 'Completada' },
  CANCELADA: { dot: 'bg-gray-300', chip: 'border-l-gray-300', label: 'Cancelada' },
  NO_ASISTIO: { dot: 'bg-red-500', chip: 'border-l-red-500', label: 'No asistió' },
};
const st = (s) => STATUS[s] || STATUS.PENDIENTE;
// Orden de estados para el select rápido del calendario.
const STATUS_OPTIONS = [
  'PENDIENTE',
  'CONFIRMADA',
  'EN_PROCESO',
  'COMPLETADA',
  'CANCELADA',
  'NO_ASISTIO',
];

function todayStr() {
  const d = new Date();
  const off = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - off).toISOString().slice(0, 10);
}
function grid(y, m) {
  const startDow = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const cells = [];
  for (let i = 0; i < startDow; i++) cells.push(null);
  for (let d = 1; d <= days; d++)
    cells.push({
      d,
      dateStr: `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
    });
  return cells;
}
const firstName = (n) => (n || '').split(' ')[0] || '—';

export default function AppointmentsCalendar({ localId = '' } = {}) {
  const { usuario } = useAuth();
  const toast = useToast();
  const isBarber = ['BARBERO', 'PROFESIONAL'].includes(usuario?.role);
  const { can } = usePermissions();
  const canEdit = can('appointments', 'edit');
  const canDelete = can('appointments', 'delete');
  // Cita pendiente de eliminar: abre el modal de confirmación propio de la app
  // (no el diálogo nativo del navegador, que no respeta el diseño).
  const [deleteTarget, setDeleteTarget] = useState(null);
  // Cita cuyo estado/borrado se está procesando (evita doble envío).
  const [busyId, setBusyId] = useState(null);

  // Cambio rápido de estado desde el calendario (confirmar, cancelar, no
  // asistió…) sin abrir el editor. Confirmar también avisa al cliente por correo.
  const changeStatus = async (id, status) => {
    if (busyId) return;
    setBusyId(id);
    try {
      await setAppointmentStatus(id, status);
      load();
    } catch (e) {
      toast.show({
        type: 'error',
        message: e?.message || 'No se pudo cambiar el estado.',
      });
    } finally {
      setBusyId(null);
    }
  };

  // Eliminar una cita: abre la confirmación con diseño propio (botón de peligro).
  const confirmDelete = async () => {
    const id = deleteTarget?.id;
    if (!id || busyId) return;
    setBusyId(id);
    try {
      await deleteAppointment(id);
      setDeleteTarget(null);
      load();
      toast.show({ type: 'success', message: 'Cita eliminada.' });
    } catch (e) {
      setDeleteTarget(null);
      toast.show({
        type: 'error',
        message: e?.message || 'No se pudo eliminar la cita.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const [cal, setCal] = useState(() => {
    const d = new Date();
    return { y: d.getFullYear(), m: d.getMonth() };
  });
  const [appts, setAppts] = useState([]);
  const [barberId, setBarberId] = useState('');
  // Descansos de todos los profesionales: [{id,name,restWeekdays,timeOff}].
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dayOpen, setDayOpen] = useState(null); // dateStr

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await getAppointmentsMonth({
        year: cal.y,
        month: cal.m,
        ...(barberId ? { barberId } : {}),
        ...(localId ? { localId } : {}),
      });
      setAppts(r?.data || []);
    } catch {
      setAppts([]);
    } finally {
      setLoading(false);
    }
  }, [cal, barberId, localId]);

  useEffect(() => {
    load();
  }, [load]);

  // Tiempo real: el calendario se actualiza solo cuando cambia una cita (nueva
  // reserva online, edición, cancelación…), igual que el inventario. Sin sondeo.
  useLiveRefresh(load);

  // Descansos: el barbero ve los suyos; dueño/admin/recepción ven todo el equipo.
  useEffect(() => {
    if (isBarber) {
      getMyRestDays()
        .then((r) => {
          const d = r?.data;
          setTeam(
            d
              ? [
                  {
                    id: d.userId,
                    name: d.name || 'Yo',
                    restWeekdays: d.restWeekdays || [],
                    timeOff: d.timeOff || [],
                  },
                ]
              : [],
          );
        })
        .catch(() => setTeam([]));
    } else {
      getRestDaysOverview()
        .then((r) => setTeam(r?.data || []))
        .catch(() => setTeam([]));
    }
  }, [isBarber]);

  // Profesionales que descansan un día dado (respeta el filtro de barbero).
  const offBarbersOn = useCallback(
    (dateStr) => {
      const weekday = new Date(`${dateStr}T00:00:00Z`).getUTCDay();
      return team
        .filter((b) => !barberId || String(b.id) === String(barberId))
        .filter(
          (b) =>
            (b.restWeekdays || []).includes(weekday) ||
            (b.timeOff || []).some(
              (t) => String(t.date).slice(0, 10) === dateStr,
            ),
        );
    },
    [team, barberId],
  );

  // Agrupa citas por día (YYYY-MM-DD).
  const byDay = useMemo(() => {
    const map = {};
    for (const a of appts) {
      const key = String(a.date).slice(0, 10);
      (map[key] = map[key] || []).push(a);
    }
    return map;
  }, [appts]);

  // Opciones de barbero: todos los profesionales (para poder ver a cualquiera,
  // aunque no tenga citas ese mes). Si no hay equipo, cae a los de las citas.
  const barberOptions = useMemo(() => {
    if (team.length) return team.map((b) => ({ id: b.id, name: b.name }));
    const m = new Map();
    for (const a of appts) if (a.barber) m.set(a.barber.id, a.barber.name);
    return [...m.entries()].map(([id, name]) => ({ id, name }));
  }, [team, appts]);

  const today = todayStr();

  const goToday = () => {
    const d = new Date();
    setCal({ y: d.getFullYear(), m: d.getMonth() });
  };

  const dayList = dayOpen ? (byDay[dayOpen] || []) : [];

  return (
    <div>
      {/* Barra superior */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() =>
              setCal((c) => (c.m === 0 ? { y: c.y - 1, m: 11 } : { y: c.y, m: c.m - 1 }))
            }
            className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-gray-50"
          >
            <ChevronLeftIcon className="h-4 w-4" />
          </button>
          <span className="min-w-[9rem] text-center text-lg font-bold text-gray-800">
            {MONTHS[cal.m]} {cal.y}
          </span>
          <button
            onClick={() =>
              setCal((c) => (c.m === 11 ? { y: c.y + 1, m: 0 } : { y: c.y, m: c.m + 1 }))
            }
            className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-gray-50"
          >
            <ChevronRightIcon className="h-4 w-4" />
          </button>
          <button
            onClick={goToday}
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            Hoy
          </button>
        </div>
        {!isBarber && barberOptions.length > 0 && (
          <select
            value={barberId}
            onChange={(e) => setBarberId(e.target.value)}
            className="rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none"
          >
            <option value="">Todos los profesionales</option>
            {barberOptions.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Rejilla del mes */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="grid grid-cols-7 border-b border-gray-100 bg-gray-50/60 text-center text-[11px] font-semibold uppercase tracking-wide text-gray-400">
          {WD.map((d) => (
            <div key={d} className="py-2">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {grid(cal.y, cal.m).map((c, i) => {
            if (!c)
              return <div key={`b${i}`} className="min-h-[92px] border-b border-r border-gray-50 bg-gray-50/30" />;
            const list = byDay[c.dateStr] || [];
            const offBs = offBarbersOn(c.dateStr);
            const off = offBs.length > 0;
            const isToday = c.dateStr === today;
            return (
              <button
                key={c.dateStr}
                onClick={() => setDayOpen(c.dateStr)}
                className={`relative min-h-[92px] border-b border-r border-gray-50 p-1.5 text-left align-top transition hover:bg-orange-50/40 ${
                  off ? 'bg-amber-50/50' : ''
                }`}
              >
                <div className="mb-1 flex items-center justify-between">
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                      isToday ? 'bg-orange-500 text-white' : 'text-gray-600'
                    }`}
                  >
                    {c.d}
                  </span>
                  {off && (
                    <span
                      className="flex items-center gap-0.5 text-amber-500"
                      title={`Descanso: ${offBs.map((b) => b.name).join(', ')}`}
                    >
                      <MoonIcon className="h-3.5 w-3.5" />
                      {!barberId && offBs.length > 1 && (
                        <span className="text-[10px] font-bold">
                          {offBs.length}
                        </span>
                      )}
                    </span>
                  )}
                </div>
                <div className="space-y-1">
                  {list.slice(0, 3).map((a) => (
                    <div
                      key={a.id}
                      className={`truncate rounded border-l-2 bg-gray-50 px-1 py-0.5 text-[10px] text-gray-600 ${st(a.status).chip}`}
                    >
                      {a.startTime?.replace(/\s*a\.\s*m\./, 'am').replace(/\s*p\.\s*m\./, 'pm')}{' '}
                      {firstName(a.customer?.name)}
                    </div>
                  ))}
                  {list.length > 3 && (
                    <div className="text-[10px] font-medium text-orange-500">
                      +{list.length - 3} más
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Leyenda */}
      <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-gray-500">
        {Object.entries(STATUS).map(([k, v]) => (
          <span key={k} className="flex items-center gap-1.5">
            <span className={`inline-block h-2.5 w-2.5 rounded-full ${v.dot}`} />
            {v.label}
          </span>
        ))}
        <span className="flex items-center gap-1.5">
          <MoonIcon className="h-3.5 w-3.5 text-amber-500" /> Descanso
        </span>
      </div>

      {loading && (
        <p className="mt-3 text-center text-sm text-gray-400">Cargando…</p>
      )}

      {/* Detalle del día */}
      {dayOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setDayOpen(null)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <div>
                <h2 className="text-lg font-bold capitalize text-gray-800">
                  {new Date(`${dayOpen}T12:00:00Z`).toLocaleDateString('es-CO', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    timeZone: 'UTC',
                  })}
                </h2>
                <p className="text-xs text-gray-500">
                  {dayList.length} cita(s)
                </p>
                {(() => {
                  // Nombre del local: si todas las citas del día son de una sola
                  // sede, se muestra en la cabecera (caso del administrador).
                  const localNames = [
                    ...new Set(
                      dayList.map((a) => a.local?.name).filter(Boolean),
                    ),
                  ];
                  return localNames.length === 1 ? (
                    <p className="text-xs font-semibold text-orange-600">
                      {localNames[0]}
                    </p>
                  ) : null;
                })()}
              </div>
              <button
                onClick={() => setDayOpen(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-y-auto p-4">
              {offBarbersOn(dayOpen).length > 0 && (
                <div className="mb-3 flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-700">
                  <MoonIcon className="mt-0.5 h-4 w-4 flex-none" />
                  <span>
                    <b>Descanso:</b>{' '}
                    {offBarbersOn(dayOpen)
                      .map((b) => b.name)
                      .join(', ')}
                    .
                  </span>
                </div>
              )}
              {dayList.length ? (
                <ul className="space-y-2">
                  {dayList.map((a) => (
                    <li
                      key={a.id}
                      className={`rounded-xl border border-l-4 border-gray-100 bg-white p-3 ${st(a.status).chip}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-gray-800">
                          {a.startTime}
                        </span>
                        {canEdit ? (
                          // Select rápido para cambiar el estado sin editar.
                          <span className="flex items-center gap-1.5">
                            <span className={`h-2 w-2 flex-none rounded-full ${st(a.status).dot}`} />
                            <select
                              value={a.status}
                              onChange={(e) => changeStatus(a.id, e.target.value)}
                              disabled={busyId === a.id}
                              className="rounded-lg border border-gray-200 bg-white px-2 py-1 text-xs font-medium text-gray-600 focus:border-orange-400 focus:outline-none disabled:opacity-50"
                            >
                              {STATUS_OPTIONS.map((s) => (
                                <option key={s} value={s}>
                                  {st(s).label}
                                </option>
                              ))}
                            </select>
                          </span>
                        ) : (
                          <span className="flex items-center gap-1.5 text-xs text-gray-500">
                            <span className={`h-2 w-2 rounded-full ${st(a.status).dot}`} />
                            {st(a.status).label}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm text-gray-700">
                        {a.customer?.name || 'Sin cliente'}
                      </p>
                      <p className="text-xs text-gray-400">
                        {a.service?.name}
                        {!isBarber && a.barber ? ` · ${a.barber.name}` : ''}
                        {a.local?.name ? ` · ${a.local.name}` : ''}
                      </p>
                      {/* Mismas opciones que en la vista de lista: cobrar,
                          editar y eliminar (según permisos del rol). */}
                      {(canEdit || canDelete || (!isBarber && (a.customer?.phone || (!['CANCELADA', 'NO_ASISTIO'].includes(a.status) && !(Array.isArray(a.sales) && a.sales.length))))) && (
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          {/* Confirmar la cita con el cliente por WhatsApp (mensaje
                              a nombre del local de la cita). Se auto-oculta si no
                              hay teléfono del cliente. */}
                          {!isBarber && <ConfirmClientButton appt={a} />}
                          {/* Enviar recordatorio/confirmación por WhatsApp desde
                              el número central de Pegazo (manual, por cita). */}
                          {!isBarber &&
                            !['CANCELADA', 'NO_ASISTIO', 'COMPLETADA'].includes(
                              a.status,
                            ) && <PushWhatsappMenu appt={a} />}
                          {!isBarber &&
                            !['CANCELADA', 'NO_ASISTIO'].includes(a.status) &&
                            !(Array.isArray(a.sales) && a.sales.length) && (
                              <Link
                                href={`/dashboard/sales?appointment=${a.id}`}
                                className="inline-flex rounded-lg bg-orange-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-orange-700"
                              >
                                Cobrar
                              </Link>
                            )}
                          {canEdit && (
                            <Link
                              href={`/dashboard/appointments/edit/${a.id}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1 text-xs font-semibold text-gray-600 hover:border-orange-300 hover:text-orange-600"
                            >
                              <PencilSquareIcon className="h-3.5 w-3.5" /> Editar
                            </Link>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(a)}
                              className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1 text-xs font-semibold text-gray-600 hover:border-red-300 hover:text-red-600"
                            >
                              <TrashIcon className="h-3.5 w-3.5" /> Eliminar
                            </button>
                          )}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-6 text-center text-sm text-gray-400">
                  Sin citas este día.
                </p>
              )}
              {/* El barbero solo visualiza: no puede crear citas. */}
              {!isBarber && (
                <Link
                  href={`/dashboard/appointments/new?date=${dayOpen}`}
                  className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-orange-500 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
                >
                  <PlusIcon className="h-4 w-4" /> Agendar en este día
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Confirmación de borrado con el diseño de la app (evita el diálogo
          nativo y los borrados por error). */}
      <ConfirmModal
        open={!!deleteTarget}
        title="¿Eliminar esta cita?"
        message={
          deleteTarget
            ? `Se eliminará la cita de ${deleteTarget.customer?.name || 'este cliente'}${deleteTarget.startTime ? ` (${deleteTarget.startTime})` : ''}. Esta acción no se puede deshacer.`
            : ''
        }
        confirmText="Eliminar"
        tone="danger"
        loading={busyId === deleteTarget?.id}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
