'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import useLiveRefresh from '@/hooks/useLiveRefresh';
import {
  PlusIcon,
  XMarkIcon,
  BanknotesIcon,
  Cog6ToothIcon,
  ClockIcon,
  CalendarDaysIcon,
  SparklesIcon,
  CheckCircleIcon,
  UserIcon,
  ArchiveBoxIcon,
  TrashIcon,
  PrinterIcon,
} from '@heroicons/react/24/outline';
import RoleGuard from '@/auth/roleGuard';
import { Roles } from '@/config/roles';
import { useAuth } from '@/context/authContext';
import { useConfirm } from '@/context/confirmContext';
import { useLocalScope } from '@/context/localScopeContext';
import Button from '@/components/ui/Button';
import MoneyInput from '@/components/ui/MoneyInput';
import AlertModal from '@/components/dashboard/modals/alertModal';
import { formatCOP } from '@/lib/api/utils/utils';
import { printSaleInvoice, printCustodyTicket } from '@/utils/printInvoice';
import { getProducts } from '@/lib/api/routes/inventory';
import { getUsers } from '@/lib/api/routes/users';
import {
  getStorage,
  checkInStorage,
  toggleStorageWash,
  checkoutStorage,
  cancelStorage,
  updateStorageSettings,
} from '@/lib/api/routes/storage';

const MODES = [
  { id: 'HORA', label: 'Por hora' },
  { id: 'DIA', label: 'Por día' },
  { id: 'SEMANA', label: 'Por semana' },
  { id: 'MENSUALIDAD', label: 'Mensualidad' },
];
const MODE_LABEL = {
  HORA: 'Por hora',
  DIA: 'Por día',
  SEMANA: 'Por semana',
  MENSUALIDAD: 'Mensualidad',
};
const modeLabel = (m) => MODE_LABEL[m] || 'Por hora';
// Tarifa (rate) y unidad de tiempo (min) por modo; espejo del backend.
const RATE_OF = (s, m) =>
  m === 'DIA'
    ? s?.dayRate || 0
    : m === 'SEMANA'
      ? s?.weekRate || 0
      : m === 'MENSUALIDAD'
        ? s?.monthRate || 0
        : s?.hourRate || 0;
const UNIT_MIN_OF = (m) =>
  m === 'DIA' ? 1440 : m === 'SEMANA' ? 10080 : m === 'MENSUALIDAD' ? 43200 : 60;
const PAY_METHODS = [
  { id: 'EFECTIVO', label: 'Efectivo' },
  { id: 'TRANSFERENCIA', label: 'Transferencia' },
  { id: 'BANCOLOMBIA', label: 'Bancolombia' },
  { id: 'DATAFONO', label: 'Datáfono' },
];

// Mismo cálculo que el backend, para mostrar el cobro en vivo.
function elapsedLabel(ms) {
  const totalMin = Math.max(0, Math.floor(ms / 60000));
  const d = Math.floor(totalMin / 1440);
  const h = Math.floor((totalMin % 1440) / 60);
  const m = totalMin % 60;
  const parts = [];
  if (d) parts.push(`${d}d`);
  if (h) parts.push(`${h}h`);
  parts.push(`${m}m`);
  return parts.join(' ');
}
function computeCharge(settings, ticket, nowMs) {
  const helmets = Math.max(1, ticket.helmetCount || 1);
  // El guardado se cobra por LOCKER (casillero), no por casco.
  const lockers = Math.max(1, ticket.lockerCount || 1);
  const mode = ticket.billingMode || settings?.defaultMode || 'HORA';
  const ms = nowMs - new Date(ticket.checkInAt).getTime();
  const label = elapsedLabel(ms);
  const rawMin = Math.max(0, Math.floor(ms / 60000));
  const grace = settings?.graceMinutes || 0;
  const rate = RATE_OF(settings, mode);
  const unitMin = UNIT_MIN_OF(mode);
  let perLocker = 0;
  // Dentro del periodo de gracia que configure el dueño no se cobra. Superado
  // ese punto, desde el minuto 1 se cobra la primera unidad completa (primera
  // hora / primer día); al pasar la unidad, el cobro es proporcional.
  if (rawMin >= grace) {
    const billable = Math.max(1, rawMin - grace);
    perLocker =
      billable <= unitMin
        ? Math.round(rate) // 1 unidad completa (mínimo, desde el minuto 1)
        : Math.round((rate * billable) / unitMin); // proporcional (fracción)
  }
  return { mode, perLocker, lockers, helmets, storageCharge: perLocker * lockers, rate, unitMin, elapsedLabel: label };
}

function Row({ l, r }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-gray-500">{l}</span>
      <span className="text-right font-semibold text-gray-800">{r}</span>
    </div>
  );
}

const money = (n) =>
  '$' + Math.round(n || 0).toLocaleString('es-CO');

// Documento térmico (80mm) imprimible, con encabezado de la empresa
// (logo + nombre + NIT + teléfono) igual para comprobante y factura.
function printReceipt(title, company, bodyHTML) {
  const w = window.open('', '_blank', 'width=340,height=620');
  if (!w) return;
  const c = company || {};
  const esc = (s) => String(s || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const header = `
    ${c.logo ? `<img class="logo" src="${esc(c.logo)}" alt=""/>` : ''}
    <h1>${esc(c.name || 'Guarda cascos')}</h1>
    ${c.nit ? `<p class="muted center">NIT ${esc(c.nit)}</p>` : ''}
    ${c.phone ? `<p class="muted center">Tel. ${esc(c.phone)}</p>` : ''}
    ${c.email ? `<p class="muted center">${esc(c.email)}</p>` : ''}
    <hr/>`;
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title>
    <style>
      *{font-family:'Courier New',monospace;box-sizing:border-box}
      body{width:280px;margin:0 auto;padding:10px;color:#000;font-size:12px;line-height:1.4}
      h1{font-size:15px;text-align:center;margin:0}
      .logo{display:block;margin:0 auto 6px;max-height:70px;max-width:200px;object-fit:contain}
      .sub{text-align:center;font-size:11px;margin:2px 0 8px}
      .big{font-size:22px;font-weight:bold;text-align:center;margin:6px 0}
      .row{display:flex;justify-content:space-between;gap:8px;margin:2px 0}
      .row .r{font-weight:bold;text-align:right}
      hr{border:none;border-top:1px dashed #000;margin:7px 0}
      .center{text-align:center}
      .muted{color:#444;font-size:10px}
      .tot{font-size:16px;font-weight:bold}
    </style></head><body onload="setTimeout(function(){window.print()},250)">
    ${header}
    ${bodyHTML}
    </body></html>`);
  w.document.close();
  w.focus();
}

function ingresoBody(t, settings) {
  const modeTxt = modeLabel(t.billingMode);
  const tarifas = [
    settings?.hourRate ? `${money(settings.hourRate)}/hora` : '',
    settings?.dayRate ? `${money(settings.dayRate)}/día` : '',
    settings?.weekRate ? `${money(settings.weekRate)}/sem` : '',
    settings?.monthRate ? `${money(settings.monthRate)}/mes` : '',
    settings?.washPrice ? `lavado ${money(settings.washPrice)}` : '',
  ].filter(Boolean).join(' · ');
  return `
    <p class="sub">Comprobante de ingreso</p>
    <div class="big">TICKET #${t.id}</div>
    <p class="center muted">Guarde este comprobante para reclamar su(s) casco(s)</p>
    <hr/>
    <div class="row"><span>${t.customerName ? 'Cliente' : 'Placa'}</span><span class="r">${t.customerName || t.plate || '—'}</span></div>
    ${t.customerPhone ? `<div class="row"><span>Celular</span><span class="r">${t.customerPhone}</span></div>` : ''}
    ${t.customerEmail ? `<div class="row"><span>Correo</span><span class="r">${t.customerEmail}</span></div>` : ''}
    <div class="row"><span>Ingreso</span><span class="r">${new Date(t.checkInAt).toLocaleString('es-CO')}</span></div>
    <div class="row"><span>Cascos</span><span class="r">${t.helmetCount}</span></div>
    ${t.washRequested ? `<div class="row"><span>Lavado</span><span class="r">${t.washCount || t.helmetCount} casco(s)</span></div>` : ''}
    <div class="row"><span>Cobro</span><span class="r">${modeTxt}</span></div>
    ${t.notes ? `<div class="row"><span>Nota</span><span class="r">${t.notes}</span></div>` : ''}
    <hr/>
    ${tarifas ? `<p class="center muted">Tarifas: ${tarifas}</p>` : ''}`;
}

function facturaBody(t, tot, methodLabel) {
  const rows = [];
  if (tot.charge.storageCharge > 0)
    rows.push(
      `<div class="row"><span>Guardado${tot.charge.elapsedLabel ? ' ' + tot.charge.elapsedLabel : ''}${tot.charge.lockers > 1 ? ' x' + tot.charge.lockers + ' lockers' : ''}</span><span class="r">${money(tot.charge.storageCharge)}</span></div>`,
    );
  if (tot.wash > 0)
    rows.push(
      `<div class="row"><span>Lavado${tot.washUnits > 1 ? ' x' + tot.washUnits : ''}</span><span class="r">${money(tot.wash)}</span></div>`,
    );
  (tot.products || []).forEach((p) =>
    rows.push(
      `<div class="row"><span>${p.name} x${p.quantity}</span><span class="r">${money((p.price || 0) * p.quantity)}</span></div>`,
    ),
  );
  return `
    <p class="sub">Factura de venta</p>
    <p class="center muted">${new Date().toLocaleString('es-CO')} · Ticket #${t.id}</p>
    <hr/>
    <div class="row"><span>${t.customerName ? 'Cliente' : 'Placa'}</span><span class="r">${t.customerName || t.plate || '—'}</span></div>
    ${t.customerPhone ? `<div class="row"><span>Celular</span><span class="r">${t.customerPhone}</span></div>` : ''}
    <div class="row"><span>Cascos</span><span class="r">${t.helmetCount}</span></div>
    <hr/>
    ${rows.join('')}
    <hr/>
    <div class="row tot"><span>TOTAL</span><span class="r">${money(tot.total)}</span></div>
    <div class="row"><span>Pago</span><span class="r">${methodLabel}</span></div>
    <hr/>
    <p class="center muted">¡Gracias por su visita!</p>`;
}

const EMPTY_CHECKIN = {
  idMode: 'datos', // 'datos' (nombre + contacto) | 'placa' (solo placa)
  customerName: '',
  customerPhone: '',
  customerEmail: '',
  plate: '',
  billingMode: 'HORA',
  washRequested: false,
  washCount: 1,
  helmetCount: 1,
  lockerCount: 1,
  receivedById: '',
  notes: '',
};

export default function StoragePage() {
  const { usuario } = useAuth();
  const confirm = useConfirm();
  const { activeLocal } = useLocalScope();
  const isOwner = ['SUPER_ADMIN', 'ADMIN'].includes(usuario?.role);
  const company = usuario?.company || {};
  const businessName = company.name || 'Guarda cascos';

  const [settings, setSettings] = useState(null);
  const [active, setActive] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [alert, setAlert] = useState({});
  const [now, setNow] = useState(Date.now());

  const [showCheckIn, setShowCheckIn] = useState(false);
  const [ci, setCi] = useState({ ...EMPTY_CHECKIN });

  const [showSettings, setShowSettings] = useState(false);
  const [sForm, setSForm] = useState(null);

  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [checkoutTarget, setCheckoutTarget] = useState(null);
  const [co, setCo] = useState({ includeWash: false, products: [], paymentMethod: 'EFECTIVO' });

  // Buscadores y filtros (los entregados viven en Ventas realizadas).
  const [q, setQ] = useState(''); // buscador en custodia
  const [washOnly, setWashOnly] = useState(false);
  // Recibo/factura en pantalla (con impresión)
  const [receipt, setReceipt] = useState(null); // {kind:'ingreso'|'factura', ...}

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getStorage(activeLocal);
      setActive(res?.data || []);
      setSettings(res?.settings || null);
      setSummary(res?.summary || null);
    } catch {
      setActive([]);
    } finally {
      setLoading(false);
    }
  }, [activeLocal]);

  useEffect(() => {
    load();
    getProducts({ limit: 500, ...(activeLocal ? { localId: activeLocal } : {}) })
      .then((r) => {
        const list = (r?.data || [])
          .map((p) => {
            const v = (p.variants || [])[0];
            return v ? { variantId: v.id, name: p.name, price: p.salePrice || 0 } : null;
          })
          .filter(Boolean);
        setProducts(list);
      })
      .catch(() => setProducts([]));
    // Usuarios registrados (para elegir quién recibe el casco). Se garantiza que
    // el usuario actual siempre esté disponible aunque no pueda listar usuarios.
    const meOption = usuario?.id ? [{ id: usuario.id, name: usuario.name || 'Yo' }] : [];
    getUsers({ limit: 200, ...(activeLocal ? { localId: activeLocal } : {}) })
      .then((r) => {
        const list = r?.data || [];
        const withMe =
          usuario?.id && !list.some((u) => u.id === usuario.id)
            ? [...meOption, ...list]
            : list;
        setUsers(withMe);
      })
      .catch(() => setUsers(meOption));
  }, [load, usuario?.id, usuario?.name, activeLocal]);
  // Tiempo real por SSE: el backend avisa cuando cambia una custodia.
  useLiveRefresh(load);

  // Reloj en vivo (cada 30s) para el cobro que corre con el tiempo.
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  const inputCls =
    'w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20';

  const doCheckIn = async () => {
    const plate = (ci.plate || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    const byPlate = ci.idMode === 'placa';

    if (byPlate) {
      if (plate.length < 5 || plate.length > 7) {
        setAlert({
          type: 'warning',
          message: 'Escribe una placa válida (ej: ABC12D).',
        });
        return;
      }
    } else {
      if (!ci.customerName.trim()) {
        setAlert({ type: 'warning', message: 'Falta el nombre del cliente.' });
        return;
      }
      const phone = ci.customerPhone.trim();
      const email = ci.customerEmail.trim();
      if (!phone && !email) {
        setAlert({ type: 'warning', message: 'Indica celular o correo del cliente.' });
        return;
      }
      if (phone && !/^3\d{9}$/.test(phone)) {
        setAlert({
          type: 'warning',
          message: 'El celular debe tener 10 dígitos y empezar por 3 (ej: 3001234567).',
        });
        return;
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setAlert({ type: 'warning', message: 'El correo no es válido.' });
        return;
      }
    }
    setBusy(true);
    try {
      const helmets = Math.max(1, Number(ci.helmetCount) || 1);
      const res = await checkInStorage({
        customerName: byPlate ? undefined : ci.customerName.trim(),
        customerPhone: byPlate ? undefined : ci.customerPhone.trim() || undefined,
        customerEmail: byPlate ? undefined : ci.customerEmail.trim() || undefined,
        plate: byPlate ? plate : undefined,
        billingMode: ci.billingMode,
        washRequested: ci.washRequested,
        washCount: ci.washRequested
          ? Math.min(Math.max(1, Number(ci.washCount) || helmets), helmets)
          : 0,
        helmetCount: helmets,
        lockerCount: Math.max(1, Number(ci.lockerCount) || 1),
        receivedById: ci.receivedById ? Number(ci.receivedById) : undefined,
        notes: ci.notes.trim() || undefined,
      });
      setCi({ ...EMPTY_CHECKIN });
      setShowCheckIn(false);
      load();
      // Muestra el comprobante de ingreso (con opción de imprimir).
      const ticket = res?.data;
      if (ticket) setReceipt({ kind: 'ingreso', ticket });
      else setAlert({ type: 'success', message: 'Casco recibido en custodia.' });
    } catch (e) {
      setAlert({ type: 'error', message: e.message || 'No se pudo registrar.' });
    } finally {
      setBusy(false);
    }
  };

  const setWash = async (t, done) => {
    setBusy(true);
    try {
      await toggleStorageWash(t.id, done);
      load();
    } catch (e) {
      setAlert({ type: 'error', message: e.message });
    } finally {
      setBusy(false);
    }
  };

  const cancelTicket = async (t) => {
    if (
      !(await confirm({
        title: 'Anular ingreso',
        message: `¿Anular el ingreso de ${t.customerName || (t.plate ? 'la placa ' + t.plate : 'este casco')}? No se cobra.`,
        confirmText: 'Anular',
      }))
    )
      return;
    setBusy(true);
    try {
      await cancelStorage(t.id);
      load();
    } catch (e) {
      setAlert({ type: 'error', message: e.message });
    } finally {
      setBusy(false);
    }
  };

  const openCheckout = (t) => {
    setCheckoutTarget(t);
    setCo({ includeWash: !!t.washRequested, products: [], paymentMethod: 'EFECTIVO' });
  };

  const addProduct = (variantId) => {
    if (!variantId) return;
    setCo((c) => {
      const exists = c.products.find((p) => p.variantId === Number(variantId));
      if (exists) return c;
      const prod = products.find((p) => p.variantId === Number(variantId));
      return { ...c, products: [...c.products, { variantId: Number(variantId), quantity: 1, name: prod?.name, price: prod?.price || 0 }] };
    });
  };
  const setProdQty = (variantId, qty) =>
    setCo((c) => ({ ...c, products: c.products.map((p) => (p.variantId === variantId ? { ...p, quantity: Math.max(1, qty) } : p)) }));
  const removeProduct = (variantId) =>
    setCo((c) => ({ ...c, products: c.products.filter((p) => p.variantId !== variantId) }));

  const checkoutTotals = useMemo(() => {
    if (!checkoutTarget) return null;
    const charge = computeCharge(settings, checkoutTarget, now);
    const washUnits = co.includeWash
      ? Math.max(1, checkoutTarget.washCount || checkoutTarget.helmetCount || 1)
      : 0;
    const wash = washUnits * (settings?.washPrice || 0);
    const prods = co.products.reduce((s, p) => s + (p.price || 0) * p.quantity, 0);
    return { charge, wash, washUnits, prods, total: charge.storageCharge + wash + prods };
  }, [checkoutTarget, settings, now, co]);

  const confirmCheckout = async () => {
    if (!checkoutTarget) return;
    setBusy(true);
    try {
      const res = await checkoutStorage(checkoutTarget.id, {
        paymentMethod: co.paymentMethod,
        includeWash: co.includeWash,
        products: co.products.map((p) => ({ inventoryVariantId: p.variantId, quantity: p.quantity })),
      });
      // Arma la factura para mostrarla/imprimirla con todos los datos.
      const methodLabel =
        (PAY_METHODS.find((m) => m.id === co.paymentMethod) || {}).label || co.paymentMethod;
      const tot = { ...checkoutTotals, products: co.products };
      const ticket = checkoutTarget;
      const sale = res?.data?.sale || null; // venta real (para impreso de Ventas realizadas)
      setCheckoutTarget(null);
      setReceipt({ kind: 'factura', ticket, tot, methodLabel, sale });
      load();
    } catch (e) {
      setAlert({ type: 'error', message: e.message || 'No se pudo cobrar.' });
    } finally {
      setBusy(false);
    }
  };

  const openSettings = () => {
    setSForm({
      hourRate: settings?.hourRate ?? '',
      dayRate: settings?.dayRate ?? '',
      weekRate: settings?.weekRate ?? '',
      monthRate: settings?.monthRate ?? '',
      washPrice: settings?.washPrice ?? '',
      graceMinutes: settings?.graceMinutes ?? 0,
      defaultMode: settings?.defaultMode ?? 'HORA',
    });
    setShowSettings(true);
  };
  const saveSettings = async () => {
    setBusy(true);
    try {
      await updateStorageSettings({
        hourRate: Number(sForm.hourRate) || 0,
        dayRate: Number(sForm.dayRate) || 0,
        weekRate: Number(sForm.weekRate) || 0,
        monthRate: Number(sForm.monthRate) || 0,
        washPrice: Number(sForm.washPrice) || 0,
        graceMinutes: Number(sForm.graceMinutes) || 0,
        defaultMode: sForm.defaultMode,
      });
      setShowSettings(false);
      setAlert({ type: 'success', message: 'Tarifas guardadas.' });
      load();
    } catch (e) {
      setAlert({ type: 'error', message: e.message });
    } finally {
      setBusy(false);
    }
  };

  const ratesConfigured =
    (settings?.hourRate || 0) > 0 ||
    (settings?.dayRate || 0) > 0 ||
    (settings?.weekRate || 0) > 0 ||
    (settings?.monthRate || 0) > 0;

  // Modos de cobro OFRECIBLES: solo los que tienen tarifa configurada (si no hay
  // ninguna aún, se muestran todos para no bloquear).
  const availableModes = (() => {
    const withRate = MODES.filter((m) => RATE_OF(settings, m.id) > 0);
    return withRate.length ? withRate : MODES;
  })();
  // Tarifas para mostrar (todas las de periodo + lavado), solo las que tienen valor.
  const tariffList = [
    { label: 'Hora', value: settings?.hourRate || 0, Icon: ClockIcon },
    { label: 'Día', value: settings?.dayRate || 0, Icon: CalendarDaysIcon },
    { label: 'Semana', value: settings?.weekRate || 0, Icon: CalendarDaysIcon },
    { label: 'Mes', value: settings?.monthRate || 0, Icon: CalendarDaysIcon },
    { label: 'Lavado', value: settings?.washPrice || 0, Icon: SparklesIcon },
  ].filter((x) => x.value > 0);

  // Filtro de la lista en custodia (buscador por # o nombre + solo lavados).
  const filteredActive = useMemo(() => {
    let list = active;
    if (washOnly) list = list.filter((t) => t.washRequested && !t.washDone);
    const s = q.trim().toLowerCase();
    if (s)
      list = list.filter(
        (t) =>
          String(t.id).includes(s) ||
          (t.customerName || '').toLowerCase().includes(s) ||
          (t.plate || '').toLowerCase().includes(s) ||
          (t.customerPhone || '').includes(s),
      );
    return list;
  }, [active, washOnly, q]);

  return (
    <RoleGuard allowedRoles={[Roles.SUPER_ADMIN, Roles.ADMIN, Roles.RECEPCIONISTA, Roles.ASESOR, Roles.CAJA]}>
      <div className="w-full p-2 sm:p-4">
        <div className="mb-1 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
          <h1 className="text-2xl font-semibold text-gray-800">Guarda cascos</h1>
          <div className="flex items-center gap-2">
            {isOwner && (
              <button
                type="button"
                onClick={openSettings}
                className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                <Cog6ToothIcon className="h-4 w-4" />
                Tarifas
              </button>
            )}
            <Button
              variant="add"
              icon={PlusIcon}
              onClick={() => {
                const first =
                  MODES.filter((m) => RATE_OF(settings, m.id) > 0)[0]?.id || 'HORA';
                const dm =
                  RATE_OF(settings, settings?.defaultMode) > 0
                    ? settings.defaultMode
                    : first;
                setCi({
                  ...EMPTY_CHECKIN,
                  billingMode: dm,
                  receivedById: usuario?.id ? String(usuario.id) : '',
                });
                setShowCheckIn(true);
              }}
            >
              Recibir casco
            </Button>
          </div>
        </div>
        <p className="mb-5 text-sm text-gray-500">
          Custodia de cascos: registra el ingreso, ofrece el lavado y al entregar el sistema
          calcula el tiempo y arma la factura (guardado + lavado + productos).
        </p>

        {!ratesConfigured && isOwner && (
          <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Aún no has configurado las tarifas. Toca <b>Tarifas</b> y define el valor por hora/día y el lavado.
          </div>
        )}

        {/* Resumen: solo los dos contadores (clicables para filtrar). Las tarifas
            viven en su propio panel, sin duplicarse. */}
        <div className="mb-5 grid grid-cols-2 gap-3 sm:max-w-xl">
          <button
            type="button"
            onClick={() => { setWashOnly(false); setQ(''); }}
            className={`group flex items-center gap-3 rounded-2xl border p-4 text-left transition hover:shadow-md ${!washOnly ? 'border-orange-400 bg-orange-50 ring-2 ring-orange-500/15' : 'border-gray-200 bg-white hover:border-orange-200'}`}
          >
            <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-orange-100 text-orange-600">
              <ArchiveBoxIcon className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-2xl font-extrabold leading-none text-orange-700">{summary?.active || 0}</span>
              <span className="mt-1 block text-xs font-semibold text-gray-500">En custodia</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => setWashOnly(true)}
            className={`group flex items-center gap-3 rounded-2xl border p-4 text-left transition hover:shadow-md ${washOnly ? 'border-amber-400 bg-amber-50 ring-2 ring-amber-500/15' : 'border-gray-200 bg-white hover:border-amber-200'}`}
          >
            <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-amber-100 text-amber-600">
              <SparklesIcon className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-2xl font-extrabold leading-none text-amber-700">{summary?.washPending || 0}</span>
              <span className="mt-1 block text-xs font-semibold text-gray-500">Lavados pendientes</span>
            </span>
          </button>
        </div>

        {/* Tarifas (único lugar): para que el cliente y el equipo vean cuánto sale
            cada modalidad. Solo se muestran las configuradas. */}
        {tariffList.length > 0 && (
          <div className="mb-5 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-gray-100 bg-gradient-to-r from-orange-50 to-amber-50 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-orange-100 text-orange-600">
                  <BanknotesIcon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-bold leading-tight text-gray-800">Tarifas</p>
                  <p className="text-[11px] text-gray-500">Guardado por locker · lavado por casco</p>
                </div>
              </div>
              {isOwner && (
                <button
                  type="button"
                  onClick={openSettings}
                  className="rounded-lg border border-orange-200 bg-white px-3 py-1.5 text-xs font-semibold text-orange-600 transition hover:bg-orange-50"
                >
                  Editar
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 divide-x divide-y divide-gray-100 sm:grid-cols-3 lg:grid-cols-5">
              {tariffList.map(({ label, value, Icon }) => (
                <div key={label} className="flex flex-col items-center gap-1.5 px-4 py-4 text-center">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-gray-50 text-gray-400">
                    <Icon className="h-5 w-5" />
                  </span>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                    {label}
                  </p>
                  <p className="text-lg font-extrabold tabular-nums text-gray-900">
                    {formatCOP(value)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Lista de cascos en custodia (los entregados están en Ventas realizadas) */}
        <>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar por # de ticket o nombre…"
              className="w-full max-w-xs rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
            />
            {washOnly && (
              <button
                type="button"
                onClick={() => setWashOnly(false)}
                className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-800"
              >
                Solo lavados pendientes
                <XMarkIcon className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          {loading ? (
          <p className="py-12 text-center text-sm text-gray-400">Cargando…</p>
        ) : filteredActive.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-white py-14 text-center">
            <ArchiveBoxIcon className="mx-auto h-8 w-8 text-gray-300" />
            <p className="mt-2 text-sm text-gray-500">{active.length === 0 ? 'No hay cascos en custodia.' : 'Sin resultados para tu búsqueda.'}</p>
            {active.length === 0 && <p className="mt-1 text-xs text-gray-400">Toca “Recibir casco” cuando llegue un cliente.</p>}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {filteredActive.map((t) => {
              const charge = computeCharge(settings, t, now);
              const washPending = t.washRequested && !t.washDone;
              return (
                <div key={t.id} className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 font-semibold text-gray-800">
                        <UserIcon className="h-4 w-4 flex-none text-gray-400" />
                        {t.customerName ? (
                          t.customerName
                        ) : t.plate ? (
                          <span className="rounded-md border-2 border-black bg-[#F5C518] px-2 py-0.5 font-mono text-sm font-extrabold tracking-wider text-black">
                            {t.plate}
                          </span>
                        ) : (
                          'Sin datos'
                        )}
                      </p>
                      <p className="text-[11px] text-gray-400">
                        {t.customerPhone || t.customerEmail || ''}
                        {t.helmetCount > 1 ? ` · ${t.helmetCount} cascos` : ''}
                        {t.lockerCount > 1 ? ` · ${t.lockerCount} lockers` : ''}
                      </p>
                      {t.receivedByName && (
                        <p className="text-[10px] text-gray-400">Recibió: {t.receivedByName}</p>
                      )}
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-semibold text-gray-600">
                          <ClockIcon className="h-3.5 w-3.5" />
                          {charge.elapsedLabel}
                        </span>
                        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-semibold text-gray-600">
                          {modeLabel(t.billingMode)}
                        </span>
                        {t.washRequested && (
                          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${t.washDone ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>
                            <SparklesIcon className="h-3.5 w-3.5" />
                            {t.washDone ? 'Casco lavado' : 'Lavado pendiente'}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] uppercase tracking-wide text-gray-400">A cobrar (guardado)</p>
                      <p className="text-xl font-extrabold text-gray-900">{formatCOP(charge.storageCharge)}</p>
                      {charge.perLocker > 0 && (
                        <p className="text-[10px] text-gray-400">
                          {charge.elapsedLabel}
                          {charge.lockers > 1 ? ` · ${formatCOP(charge.perLocker)}/locker` : ''}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        title="Reimprimir comprobante"
                        onClick={() => printCustodyTicket(t, usuario, settings)}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold text-gray-500 hover:bg-gray-100"
                      >
                        <PrinterIcon className="h-3.5 w-3.5" />
                        Comprobante
                      </button>
                      {washPending && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setWash(t, true)}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                        >
                          <SparklesIcon className="h-3.5 w-3.5" />
                          Marcar lavado listo
                        </button>
                      )}
                      {isOwner && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => cancelTicket(t)}
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold text-gray-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        >
                          <TrashIcon className="h-3.5 w-3.5" />
                          Anular
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => openCheckout(t)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-orange-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-orange-700 disabled:opacity-50"
                    >
                      <BanknotesIcon className="h-4 w-4" />
                      Cobrar y entregar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        </>

        {/* Modal: recibir casco (check-in) — diseño pro */}
        {showCheckIn && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" onClick={() => setShowCheckIn(false)}>
            <div className="flex max-h-[94vh] w-full max-w-md flex-col overflow-hidden rounded-3xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="relative bg-gradient-to-br from-orange-500 to-amber-500 px-6 py-5 text-white">
                <button onClick={() => setShowCheckIn(false)} className="absolute right-4 top-4 text-white/80 hover:text-white">
                  <XMarkIcon className="h-5 w-5" />
                </button>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-white/80">Guarda cascos</p>
                <h2 className="mt-1 flex items-center gap-2 text-xl font-bold">
                  <ArchiveBoxIcon className="h-6 w-6" /> Recibir casco
                </h2>
              </div>
              <div className="flex-1 space-y-3 overflow-y-auto px-6 py-5">
                {/* Modo de identificación: con datos o SOLO placa (para quien no
                    quiere dar datos). */}
                <div className="grid grid-cols-2 gap-1 rounded-xl bg-gray-100 p-1">
                  <button
                    type="button"
                    onClick={() => setCi((c) => ({ ...c, idMode: 'datos' }))}
                    className={`rounded-lg py-2 text-sm font-semibold transition ${
                      ci.idMode === 'datos'
                        ? 'bg-white text-gray-800 shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Con datos
                  </button>
                  <button
                    type="button"
                    onClick={() => setCi((c) => ({ ...c, idMode: 'placa' }))}
                    className={`rounded-lg py-2 text-sm font-semibold transition ${
                      ci.idMode === 'placa'
                        ? 'bg-white text-gray-800 shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Solo placa
                  </button>
                </div>

                {ci.idMode === 'datos' ? (
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-gray-600">Nombre completo del cliente</label>
                    <input
                      value={ci.customerName}
                      onChange={(e) => setCi((c) => ({ ...c, customerName: e.target.value.toUpperCase() }))}
                      placeholder="EJ: JUAN PÉREZ"
                      className={`${inputCls} uppercase placeholder:normal-case`}
                    />
                  </div>
                ) : (
                  <div>
                    <label className="mb-1 block text-center text-xs font-semibold text-gray-600">
                      Placa del vehículo
                    </label>
                    {/* Placa amarilla estilo Colombia */}
                    <div className="mx-auto w-full max-w-[320px] select-none rounded-2xl border-[3px] border-black bg-[#F5C518] p-2 shadow-[0_5px_0_rgba(0,0,0,0.28)]">
                      <div className="flex items-center justify-center gap-1.5 pb-0.5">
                        <span className="flex overflow-hidden rounded-[2px] border border-black/40">
                          <span className="h-2.5 w-2 bg-[#FCD116]" />
                          <span className="h-2.5 w-2 bg-[#003893]" />
                          <span className="h-2.5 w-2 bg-[#CE1126]" />
                        </span>
                        <span className="text-[11px] font-extrabold tracking-[0.35em] text-black">
                          COLOMBIA
                        </span>
                      </div>
                      <input
                        autoFocus
                        value={ci.plate}
                        onChange={(e) =>
                          setCi((c) => ({
                            ...c,
                            plate: e.target.value
                              .toUpperCase()
                              .replace(/[^A-Z0-9]/g, '')
                              .slice(0, 7),
                          }))
                        }
                        placeholder="ABC12D"
                        inputMode="text"
                        maxLength={7}
                        className="w-full bg-transparent py-1 text-center font-mono text-3xl font-extrabold uppercase tracking-[0.18em] text-black placeholder:text-black/25 focus:outline-none sm:text-4xl"
                      />
                    </div>
                    <p className="mt-1.5 text-center text-[11px] text-gray-500">
                      Ideal para clientes que no quieren dar datos.
                    </p>
                  </div>
                )}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-600">Quién recibe (asesor a cargo)</label>
                  <select
                    value={ci.receivedById}
                    onChange={(e) => setCi((c) => ({ ...c, receivedById: e.target.value }))}
                    className={inputCls}
                  >
                    <option value="">— Selecciona —</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name}
                        {u.id === usuario?.id ? ' (yo)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
                {ci.idMode === 'datos' && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-gray-600">Celular</label>
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={ci.customerPhone}
                        onChange={(e) =>
                          setCi((c) => ({
                            ...c,
                            customerPhone: e.target.value.replace(/\D/g, '').slice(0, 10),
                          }))
                        }
                        placeholder="3001234567"
                        className={`${inputCls} ${
                          ci.customerPhone && !/^3\d{9}$/.test(ci.customerPhone)
                            ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
                            : ''
                        }`}
                      />
                      {ci.customerPhone && !/^3\d{9}$/.test(ci.customerPhone) && (
                        <p className="mt-1 text-[11px] text-red-500">
                          10 dígitos, empieza por 3.
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-gray-600">Correo (opcional)</label>
                      <input value={ci.customerEmail} onChange={(e) => setCi((c) => ({ ...c, customerEmail: e.target.value }))} placeholder="correo@…" className={inputCls} />
                    </div>
                  </div>
                )}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-600">Cobro (guardado)</label>
                  <select value={ci.billingMode} onChange={(e) => setCi((c) => ({ ...c, billingMode: e.target.value }))} className={inputCls}>
                    {availableModes.map((m) => {
                      const r = RATE_OF(settings, m.id);
                      return (
                        <option key={m.id} value={m.id}>
                          {m.label}{r > 0 ? ` · ${formatCOP(r)}` : ''}
                        </option>
                      );
                    })}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-gray-600"># de cascos</label>
                    <input type="number" min="1" value={ci.helmetCount} onChange={(e) => setCi((c) => ({ ...c, helmetCount: e.target.value }))} className={inputCls} />
                    <p className="mt-1 text-[10px] text-gray-400">Para el lavado (individual).</p>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-gray-600"># de lockers</label>
                    <input type="number" min="1" value={ci.lockerCount} onChange={(e) => setCi((c) => ({ ...c, lockerCount: e.target.value }))} className={inputCls} />
                    <p className="mt-1 text-[10px] text-gray-400">El guardado se cobra por locker.</p>
                  </div>
                </div>
                <div className="rounded-xl border border-gray-200 px-3 py-2.5">
                  <label className="flex cursor-pointer items-center gap-2 text-sm">
                    <input type="checkbox" checked={ci.washRequested} onChange={(e) => setCi((c) => ({ ...c, washRequested: e.target.checked, washCount: c.washCount || Number(c.helmetCount) || 1 }))} className="h-4 w-4 accent-orange-500" />
                    <SparklesIcon className="h-4 w-4 text-orange-500" />
                    El cliente quiere <b>lavado</b> {settings?.washPrice ? `(${formatCOP(settings.washPrice)} c/u)` : ''}
                  </label>
                  {ci.washRequested && Number(ci.helmetCount) > 1 && (
                    <div className="mt-2 flex items-center gap-2 pl-6 text-sm text-gray-600">
                      ¿Cuántos lavar?
                      <input
                        type="number"
                        min="1"
                        max={Number(ci.helmetCount) || 1}
                        value={ci.washCount}
                        onChange={(e) => setCi((c) => ({ ...c, washCount: e.target.value }))}
                        className="w-16 rounded-lg border border-gray-200 px-2 py-1 text-sm"
                      />
                      <span className="text-xs text-gray-400">de {ci.helmetCount}</span>
                    </div>
                  )}
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-600">Nota (opcional)</label>
                  <input value={ci.notes} onChange={(e) => setCi((c) => ({ ...c, notes: e.target.value }))} placeholder="Ej: casco negro con visor" className={inputCls} />
                </div>
                <p className="text-[11px] text-gray-400">La hora de ingreso se registra automáticamente ahora.</p>
              </div>
              <div className="flex justify-end gap-2 border-t border-gray-100 px-6 py-4">
                <Button variant="secondary" onClick={() => setShowCheckIn(false)}>Cancelar</Button>
                <Button variant="primary" icon={CheckCircleIcon} onClick={doCheckIn} loading={busy}>Recibir</Button>
              </div>
            </div>
          </div>
        )}

        {/* Modal: cobrar y entregar (diseño pro) */}
        {checkoutTarget && checkoutTotals && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" onClick={() => setCheckoutTarget(null)}>
            <div className="flex max-h-[94vh] w-full max-w-md flex-col overflow-hidden rounded-3xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
              {/* Encabezado con degradado */}
              <div className="relative bg-gradient-to-br from-orange-500 via-orange-500 to-amber-500 px-6 py-5 text-white">
                <button onClick={() => setCheckoutTarget(null)} className="absolute right-4 top-4 text-white/80 hover:text-white">
                  <XMarkIcon className="h-5 w-5" />
                </button>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-white/80">Cobrar y entregar</p>
                <h2 className="mt-1 text-xl font-bold leading-tight">{checkoutTarget.customerName || (checkoutTarget.plate ? `Placa ${checkoutTarget.plate}` : 'Sin datos')}</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold backdrop-blur">
                    <ClockIcon className="h-3.5 w-3.5" /> {checkoutTotals.charge.elapsedLabel}
                  </span>
                  <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold backdrop-blur">
                    {checkoutTarget.helmetCount} casco{checkoutTarget.helmetCount > 1 ? 's' : ''}
                  </span>
                  <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold backdrop-blur">
                    Ticket #{checkoutTarget.id}
                  </span>
                  {checkoutTarget.receivedByName && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold backdrop-blur">
                      <UserIcon className="h-3.5 w-3.5" /> Recibió: {checkoutTarget.receivedByName}
                    </span>
                  )}
                </div>
              </div>

              {/* Cuerpo (desglose) */}
              <div className="flex-1 overflow-y-auto px-6 py-5">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-gray-400">Detalle del cobro</p>
                <div className="space-y-2">
                  {/* Guardado */}
                  <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-gray-50/60 px-3.5 py-3">
                    <span className="grid h-9 w-9 flex-none place-items-center rounded-xl bg-orange-100 text-orange-600">
                      <ClockIcon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-gray-800">Guardado</p>
                      <p className="text-[11px] text-gray-400">
                        {checkoutTotals.charge.perLocker > 0
                          ? `${modeLabel(checkoutTotals.charge.mode)} · ${checkoutTotals.charge.elapsedLabel}${checkoutTotals.charge.lockers > 1 ? ` · ${formatCOP(checkoutTotals.charge.perLocker)} × ${checkoutTotals.charge.lockers} lockers` : ''}`
                          : checkoutTotals.charge.mode === 'MENSUALIDAD'
                            ? 'Cubierto por mensualidad'
                            : checkoutTotals.charge.elapsedLabel}
                      </p>
                    </div>
                    <span className="font-bold tabular-nums text-gray-900">{formatCOP(checkoutTotals.charge.storageCharge)}</span>
                  </div>

                  {/* Lavado (toggle) */}
                  <button
                    type="button"
                    onClick={() => setCo((c) => ({ ...c, includeWash: !c.includeWash }))}
                    className={`flex w-full items-center gap-3 rounded-2xl border px-3.5 py-3 text-left transition ${co.includeWash ? 'border-emerald-200 bg-emerald-50/60' : 'border-gray-100 bg-white'}`}
                  >
                    <span className={`grid h-9 w-9 flex-none place-items-center rounded-xl ${co.includeWash ? 'bg-emerald-100 text-emerald-600' : 'bg-gray-100 text-gray-400'}`}>
                      <SparklesIcon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-gray-800">
                        Lavado {co.includeWash ? '· incluido' : ''}
                      </p>
                      <p className="text-[11px] text-gray-400">
                        {checkoutTotals.washUnits > 1 ? `${checkoutTotals.washUnits} cascos` : 'Toca para incluir / quitar'}
                      </p>
                    </div>
                    <span className={`font-bold tabular-nums ${co.includeWash ? 'text-gray-900' : 'text-gray-300'}`}>{formatCOP(checkoutTotals.wash)}</span>
                  </button>

                  {/* Productos */}
                  {co.products.map((p) => (
                    <div key={p.variantId} className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white px-3.5 py-2.5">
                      <span className="grid h-9 w-9 flex-none place-items-center rounded-xl bg-orange-100 text-orange-600">
                        <ArchiveBoxIcon className="h-5 w-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-gray-800">{p.name}</p>
                        <div className="mt-0.5 flex items-center gap-1.5">
                          <button onClick={() => setProdQty(p.variantId, p.quantity - 1)} className="grid h-5 w-5 place-items-center rounded bg-gray-100 text-gray-600 hover:bg-gray-200">−</button>
                          <span className="w-6 text-center text-xs font-semibold">{p.quantity}</span>
                          <button onClick={() => setProdQty(p.variantId, p.quantity + 1)} className="grid h-5 w-5 place-items-center rounded bg-gray-100 text-gray-600 hover:bg-gray-200">+</button>
                          <button onClick={() => removeProduct(p.variantId)} className="ml-1 text-gray-300 hover:text-red-500"><XMarkIcon className="h-3.5 w-3.5" /></button>
                        </div>
                      </div>
                      <span className="font-bold tabular-nums text-gray-900">{formatCOP((p.price || 0) * p.quantity)}</span>
                    </div>
                  ))}
                </div>

                {/* Agregar producto */}
                {products.length > 0 && (
                  <select
                    onChange={(e) => { addProduct(e.target.value); e.target.value = ''; }}
                    className={`mt-2.5 ${inputCls}`}
                    defaultValue=""
                  >
                    <option value="">+ Agregar producto…</option>
                    {products.map((p) => <option key={p.variantId} value={p.variantId}>{p.name} · {formatCOP(p.price)}</option>)}
                  </select>
                )}
              </div>

              {/* Pie: total + método + cobrar */}
              <div className="border-t border-gray-100 bg-white px-6 py-4">
                <div className="flex items-end justify-between">
                  <span className="text-sm font-semibold text-gray-500">Total a cobrar</span>
                  <span className="text-3xl font-black tabular-nums text-gray-900">{formatCOP(checkoutTotals.total)}</span>
                </div>

                <p className="mb-1.5 mt-3 text-[11px] font-semibold uppercase tracking-wide text-gray-400">Método de pago</p>
                <div className="grid grid-cols-2 gap-2">
                  {PAY_METHODS.map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setCo((c) => ({ ...c, paymentMethod: pm.id }))}
                      className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${co.paymentMethod === pm.id ? 'border-orange-500 bg-orange-50 text-orange-700 ring-2 ring-orange-500/20' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                    >
                      {pm.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={confirmCheckout}
                  disabled={busy}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-3.5 text-base font-bold text-white shadow-lg shadow-orange-500/25 transition hover:from-orange-400 hover:to-amber-400 disabled:opacity-60"
                >
                  {busy ? (
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  ) : (
                    <BanknotesIcon className="h-5 w-5" />
                  )}
                  Cobrar y entregar · {formatCOP(checkoutTotals.total)}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal: tarifas (dueño) */}
        {showSettings && sForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowSettings(false)}>
            <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-800">Tarifas de guarda cascos</h2>
                <button onClick={() => setShowSettings(false)} className="text-gray-400 hover:text-gray-600">
                  <XMarkIcon className="h-5 w-5" />
                </button>
              </div>
              <div className="space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                  Tarifas de guardado
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-gray-600">Valor por hora</label>
                    <MoneyInput value={sForm.hourRate} onChange={(v) => setSForm((f) => ({ ...f, hourRate: v }))} className={inputCls} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-gray-600">Valor por día</label>
                    <MoneyInput value={sForm.dayRate} onChange={(v) => setSForm((f) => ({ ...f, dayRate: v }))} className={inputCls} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-gray-600">Valor por semana</label>
                    <MoneyInput value={sForm.weekRate} onChange={(v) => setSForm((f) => ({ ...f, weekRate: v }))} className={inputCls} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-gray-600">Valor por mes (mensualidad)</label>
                    <MoneyInput value={sForm.monthRate} onChange={(v) => setSForm((f) => ({ ...f, monthRate: v }))} className={inputCls} />
                  </div>
                </div>
                <p className="text-[11px] text-gray-400">
                  Deja en 0 las que no uses. Solo aparecerán como opción de cobro las que tengan valor.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-gray-600">Valor del lavado</label>
                    <MoneyInput value={sForm.washPrice} onChange={(v) => setSForm((f) => ({ ...f, washPrice: v }))} className={inputCls} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-gray-600">Minutos de gracia</label>
                    <input type="number" min="0" value={sForm.graceMinutes} onChange={(e) => setSForm((f) => ({ ...f, graceMinutes: e.target.value }))} className={inputCls} />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-600">Cobro por defecto</label>
                  <select value={sForm.defaultMode} onChange={(e) => setSForm((f) => ({ ...f, defaultMode: e.target.value }))} className={inputCls}>
                    {MODES.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
                  </select>
                </div>
                <p className="text-[11px] text-gray-400">Los minutos de gracia son el tiempo inicial sin cobro. El cobro se calcula redondeando hacia arriba a la siguiente hora/día.</p>
              </div>
              <div className="mt-5 flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setShowSettings(false)}>Cancelar</Button>
                <Button variant="primary" icon={CheckCircleIcon} onClick={saveSettings} loading={busy}>Guardar tarifas</Button>
              </div>
            </div>
          </div>
        )}

        {/* Comprobante / factura en pantalla (con impresión) */}
        {receipt && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" onClick={() => setReceipt(null)}>
            <div className="w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="relative flex items-center gap-3 bg-gradient-to-br from-orange-500 to-amber-500 px-6 py-5 text-white">
                <button onClick={() => setReceipt(null)} className="absolute right-4 top-4 text-white/80 hover:text-white">
                  <XMarkIcon className="h-5 w-5" />
                </button>
                <span className="grid h-10 w-10 flex-none place-items-center rounded-2xl bg-white/20">
                  {receipt.kind === 'ingreso' ? <CheckCircleIcon className="h-6 w-6" /> : <BanknotesIcon className="h-6 w-6" />}
                </span>
                <div>
                  <p className="text-base font-bold">
                    {receipt.kind === 'ingreso' ? 'Casco recibido' : 'Cobrado y entregado'}
                  </p>
                  <p className="text-xs text-white/80">Ticket #{receipt.ticket.id}</p>
                </div>
              </div>

              <div className="p-5">
                <div className="rounded-xl border border-dashed border-gray-300 p-4 text-sm">
                  {company.logo && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={company.logo} alt="" className="mx-auto mb-2 max-h-14 object-contain" />
                  )}
                  <p className="text-center font-bold text-gray-800">{businessName}</p>
                  {company.nit && <p className="text-center text-[11px] text-gray-400">NIT {company.nit}</p>}
                  {company.phone && <p className="text-center text-[11px] text-gray-400">Tel. {company.phone}</p>}
                  <p className="mb-2 mt-1 text-center text-[11px] font-semibold text-gray-500">
                    {receipt.kind === 'ingreso' ? 'Comprobante de ingreso' : 'Factura de venta'}
                  </p>
                  <div className="space-y-1 border-t border-gray-100 pt-2">
                    {receipt.ticket.customerName ? (
                      <Row l="Cliente" r={receipt.ticket.customerName} />
                    ) : receipt.ticket.plate ? (
                      <Row l="Placa" r={receipt.ticket.plate} />
                    ) : null}
                    {receipt.ticket.customerPhone && <Row l="Celular" r={receipt.ticket.customerPhone} />}
                    {receipt.kind === 'ingreso' ? (
                      <>
                        <Row l="Ingreso" r={new Date(receipt.ticket.checkInAt).toLocaleString('es-CO')} />
                        <Row l="Cascos" r={receipt.ticket.helmetCount} />
                        {receipt.ticket.washRequested && (
                          <Row l="Lavado" r={`${receipt.ticket.washCount || receipt.ticket.helmetCount} casco(s)`} />
                        )}
                        <Row l="Cobro" r={modeLabel(receipt.ticket.billingMode)} />
                      </>
                    ) : (
                      <>
                        {receipt.tot.charge.storageCharge > 0 && (
                          <Row l={`Guardado${receipt.tot.charge.lockers > 1 ? ' ×' + receipt.tot.charge.lockers + ' lockers' : ''}`} r={formatCOP(receipt.tot.charge.storageCharge)} />
                        )}
                        {receipt.tot.wash > 0 && <Row l={`Lavado${receipt.tot.washUnits > 1 ? ' ×' + receipt.tot.washUnits : ''}`} r={formatCOP(receipt.tot.wash)} />}
                        {(receipt.tot.products || []).map((p) => (
                          <Row key={p.variantId} l={`${p.name} ×${p.quantity}`} r={formatCOP((p.price || 0) * p.quantity)} />
                        ))}
                        <div className="mt-1 flex justify-between border-t border-gray-200 pt-2 text-base font-extrabold text-gray-900">
                          <span>TOTAL</span>
                          <span>{formatCOP(receipt.tot.total)}</span>
                        </div>
                        <Row l="Pago" r={receipt.methodLabel} />
                      </>
                    )}
                  </div>
                  {receipt.kind === 'ingreso' && (
                    <p className="mt-3 text-center text-[10px] text-gray-400">
                      Guarde este comprobante para reclamar su(s) casco(s).
                    </p>
                  )}
                </div>

                <div className="mt-4 flex justify-end gap-2">
                  <Button variant="secondary" onClick={() => setReceipt(null)}>Cerrar</Button>
                  <Button
                    variant="primary"
                    icon={PrinterIcon}
                    onClick={() => {
                      if (receipt.kind === 'factura' && receipt.sale) {
                        printSaleInvoice(receipt.sale, usuario, {
                          customerName: receipt.ticket?.customerName,
                          plate: receipt.ticket?.plate,
                        });
                      } else if (receipt.kind === 'ingreso') {
                        printCustodyTicket(receipt.ticket, usuario, settings);
                      } else {
                        printReceipt('Factura', company, facturaBody(receipt.ticket, receipt.tot, receipt.methodLabel));
                      }
                    }}
                  >
                    Imprimir
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        <AlertModal type={alert.type} message={alert.message} onClose={() => setAlert({})} />
      </div>
    </RoleGuard>
  );
}
