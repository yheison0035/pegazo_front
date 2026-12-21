'use client';

import { useEffect, useRef, useState } from 'react';
import RoleGuard from '@/auth/roleGuard';
import { Roles, ALL_EXCEPT_BARBER } from '@/config/roles';
import {
  GiftIcon,
  BuildingStorefrontIcon,
  ClockIcon,
  SparklesIcon,
  SwatchIcon,
  CheckIcon,
  LockClosedIcon,
  CalculatorIcon,
  ReceiptPercentIcon,
  ChatBubbleBottomCenterTextIcon,
  EnvelopeIcon,
  KeyIcon,
  TrashIcon,
  BanknotesIcon,
  BellAlertIcon,
} from '@heroicons/react/24/outline';
import {
  linkAccountant,
  getLinkedAccountants,
  unlinkAccountant,
} from '@/lib/api/routes/accountant';
import { getTerms } from '@/config/terminology';
import Button from '@/components/ui/Button';
import AlertModal from '@/components/dashboard/modals/alertModal';
import LogoUploader from '@/components/ui/LogoUploader';
import LocalFilter from '@/components/ui/LocalFilter';
import { useAuth } from '@/context/authContext';
import { isServicesBusiness, effectiveModules } from '@/lib/appointmentsAccess';
import Link from 'next/link';
import LoanSettingsForm from '@/components/prestamos/LoanSettingsForm';
import {
  getCompanySettings,
  updateLoyalty,
  updateCompanyProfile,
  updateCompanyHours,
  updateCrmTheme,
  updateCrmFont,
  updateCashPolicy,
  updateAccountingBasis,
  updateBooksClose,
  updateAccountingEnabled,
  updateFiscal,
  updateTerminology,
  updateCompanyMail,
  testCompanyMail,
  updateCreditReminders,
  getNotifySettings,
  updateNotifySettings,
} from '@/lib/api/routes/company';
import { CRM_FONTS, googleFontHref } from '@/config/crmFonts';

// Editor de vocabulario propio de la empresa (barbería vs estética, etc.).
// Solo guarda lo que el dueño cambia; lo vacío usa el término del tipo de negocio.
const TERM_FIELDS = [
  { key: 'attendant', label: 'Quien atiende (singular)', hint: 'Ej: Barbero, Especialista, Doctor' },
  { key: 'attendantPlural', label: 'Quien atiende (plural)', hint: 'Ej: Barberos, Especialistas' },
  { key: 'customer', label: 'Cliente (singular)', hint: 'Ej: Cliente, Paciente' },
  { key: 'customerPlural', label: 'Clientes (plural)', hint: 'Ej: Clientes, Pacientes' },
  { key: 'product', label: 'Producto (singular)', hint: 'Ej: Producto, Prenda, Plato' },
  { key: 'productPlural', label: 'Productos (plural)', hint: 'Ej: Productos, Prendas' },
  { key: 'service', label: 'Servicio (singular)', hint: 'Ej: Servicio, Tratamiento' },
  { key: 'servicePlural', label: 'Servicios (plural)', hint: 'Ej: Servicios, Tratamientos' },
  { key: 'sale', label: 'Venta (singular)', hint: 'Ej: Venta, Pedido' },
  { key: 'salePlural', label: 'Ventas (plural)', hint: 'Ej: Ventas, Pedidos' },
  { key: 'catalogLabel', label: 'Nombre del catálogo', hint: 'Ej: Inventario, Menú, Medicamentos' },
];

function TerminologyCard({ initial }) {
  const auth = useAuth();
  const usuario = auth?.usuario;
  const setUsuario = auth?.setUsuario;
  // Placeholder = término por tipo de negocio, SIN los overrides propios (para
  // que muestre a qué volvería si se deja en blanco).
  const defaults = getTerms({ type: usuario?.company?.type });
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [ok, setOk] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Solo los overrides propios (lo vacío = usar el término por defecto).
    setForm(initial?.terminology || {});
  }, [initial]);

  const save = async () => {
    setSaving(true);
    setError('');
    setOk(false);
    try {
      // Enviar solo los que tienen texto.
      const dto = {};
      for (const f of TERM_FIELDS) {
        const v = (form[f.key] || '').trim();
        if (v) dto[f.key] = v;
      }
      await updateTerminology(dto);
      // Aplica en vivo: actualiza el contexto para que el menú y los textos
      // cambien al instante sin recargar.
      if (setUsuario && usuario) {
        setUsuario({
          ...usuario,
          company: {
            ...usuario.company,
            terminology: Object.keys(dto).length ? dto : null,
          },
        });
      }
      setOk(true);
      setTimeout(() => setOk(false), 2500);
    } catch (e) {
      setError(e?.message || 'No se pudo guardar');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-start gap-3">
        <div className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-orange-50">
          <ChatBubbleBottomCenterTextIcon className="h-5 w-5 text-orange-500" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-800">Terminología</h3>
          <p className="text-sm text-gray-500">
            Adapta las palabras del CRM a tu negocio. Deja en blanco para usar el
            término por defecto de tu tipo de negocio.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {TERM_FIELDS.map((f) => (
          <div key={f.key}>
            <label className="text-xs font-medium text-gray-500">
              {f.label}
            </label>
            <input
              value={form[f.key] || ''}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, [f.key]: e.target.value }))
              }
              placeholder={defaults[f.key] || f.hint}
              className="mt-0.5 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        ))}
      </div>

      {error && (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="mt-4 flex items-center gap-3">
        <Button variant="primary" onClick={save} loading={saving} disabled={saving}>
          Guardar
        </Button>
        {ok && (
          <span className="inline-flex items-center gap-1 text-sm font-medium text-emerald-600">
            <CheckIcon className="h-4 w-4" /> Guardado
          </span>
        )}
      </div>
      <p className="mt-3 text-xs text-gray-400">
        Los cambios se aplican al instante en el menú y los textos del panel.
      </p>
    </div>
  );
}

function CompanyProfileCard({ initial }) {
  const [form, setForm] = useState({
    name: '',
    logo: '',
    phone: '',
    email: '',
    nit: '',
  });
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({});

  useEffect(() => {
    if (initial) {
      setForm({
        name: initial.name || '',
        logo: initial.logo || '',
        phone: initial.phone || '',
        email: initial.email || '',
        nit: initial.nit || '',
      });
    }
  }, [initial]);

  const save = async () => {
    setSaving(true);
    try {
      await updateCompanyProfile(form);
      setAlert({ type: 'success', message: 'Datos de la empresa actualizados.' });
    } catch (e) {
      setAlert({ type: 'error', message: e.message || 'No se pudo guardar.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-orange-50 text-orange-600">
          <BuildingStorefrontIcon className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-800">Datos de la empresa</h2>
          <p className="text-sm text-gray-500">
            Nombre, logo y contacto (aparecen en facturas y en el panel).
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        <LogoUploader
          value={form.logo}
          onChange={(url) => setForm((f) => ({ ...f, logo: url }))}
          label="Logo del negocio"
        />
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Nombre del negocio
          </label>
          <input
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="w-full rounded-xl border border-gray-200 px-4 py-2 text-sm focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
          />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Teléfono
            </label>
            <input
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              className="w-full rounded-xl border border-gray-200 px-4 py-2 text-sm focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Correo
            </label>
            <input
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="w-full rounded-xl border border-gray-200 px-4 py-2 text-sm focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-gray-700">
              NIT / documento fiscal
            </label>
            <input
              value={form.nit}
              onChange={(e) => setForm((f) => ({ ...f, nit: e.target.value }))}
              placeholder="Aparece en las facturas"
              className="w-full rounded-xl border border-gray-200 px-4 py-2 text-sm focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
            />
          </div>
        </div>
      </div>

      <div className="mt-5">
        <Button variant="primary" onClick={save} loading={saving}>
          Guardar
        </Button>
      </div>
      <AlertModal type={alert.type} message={alert.message} onClose={() => setAlert({})} />
    </div>
  );
}

const inputCls =
  'w-full rounded-xl border border-gray-200 px-4 py-2 text-sm focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20';

function MailCard({ initial }) {
  const [form, setForm] = useState({
    mailFromName: '',
    mailHost: '',
    mailPort: '',
    mailUser: '',
    mailFromEmail: '',
    mailPassword: '',
  });
  const [configured, setConfigured] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testTo, setTestTo] = useState('');
  const [alert, setAlert] = useState({});
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  useEffect(() => {
    if (initial) {
      setForm((f) => ({
        ...f,
        mailFromName: initial.mailFromName || '',
        mailHost: initial.mailHost || '',
        mailPort: initial.mailPort ? String(initial.mailPort) : '',
        mailUser: initial.mailUser || '',
        mailFromEmail: initial.mailFromEmail || '',
        mailPassword: '',
      }));
      setConfigured(!!initial.mailConfigured);
      setTestTo(initial.mailUser || initial.email || '');
    }
  }, [initial]);

  const usarGmail = () =>
    setForm((f) => ({ ...f, mailHost: 'smtp.gmail.com', mailPort: '587' }));

  const save = async () => {
    setSaving(true);
    try {
      const dto = {
        mailFromName: form.mailFromName,
        mailHost: form.mailHost,
        mailPort: form.mailPort ? Number(form.mailPort) : null,
        mailUser: form.mailUser,
        mailFromEmail: form.mailFromEmail || form.mailUser,
      };
      // La contraseña solo se envía si el usuario escribió una nueva.
      if (form.mailPassword) dto.mailPassword = form.mailPassword;
      const res = await updateCompanyMail(dto);
      setConfigured(!!res?.data?.mailConfigured);
      setForm((f) => ({ ...f, mailPassword: '' }));
      setAlert({ type: 'success', message: 'Correo del negocio guardado.' });
    } catch (e) {
      setAlert({ type: 'error', message: e.message || 'No se pudo guardar.' });
    } finally {
      setSaving(false);
    }
  };

  const test = async () => {
    if (!testTo) {
      setAlert({ type: 'error', message: 'Escribe un correo para la prueba.' });
      return;
    }
    setTesting(true);
    try {
      const res = await testCompanyMail(testTo);
      setAlert({
        type: 'success',
        message: res?.message || 'Correo de prueba enviado.',
      });
    } catch (e) {
      setAlert({ type: 'error', message: e.message || 'No se pudo enviar.' });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-orange-50 text-orange-600">
          <EnvelopeIcon className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-800">
            Correo del negocio{' '}
            <span className="ml-1 rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-500 align-middle">
              Opcional
            </span>
          </h2>
          <p className="text-sm text-gray-500">
            No necesitas configurar nada: tus correos a clientes (restablecer
            contraseña, etc.) ya salen automáticamente con tu logo, color y
            nombre. Configura esto <b>solo si quieres usar tu propio correo</b>{' '}
            como remitente.
          </p>
        </div>
      </div>

      <div className="mt-3">
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            configured
              ? 'bg-emerald-500/10 text-emerald-600'
              : 'bg-amber-500/10 text-amber-600'
          }`}
        >
          <span
            className={`inline-block h-1.5 w-1.5 rounded-full ${
              configured ? 'bg-emerald-500' : 'bg-amber-500'
            }`}
          />
          {configured ? 'Correo configurado' : 'Sin configurar'}
        </span>
      </div>

      <div className="mt-4 space-y-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Nombre que verá el cliente (remitente)
          </label>
          <input
            value={form.mailFromName}
            onChange={set('mailFromName')}
            placeholder="Ej: Mi Tienda"
            className={inputCls}
          />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Servidor SMTP (host)
            </label>
            <input
              value={form.mailHost}
              onChange={set('mailHost')}
              placeholder="smtp.gmail.com"
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Puerto
            </label>
            <input
              value={form.mailPort}
              onChange={set('mailPort')}
              inputMode="numeric"
              placeholder="587"
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Usuario (tu correo)
            </label>
            <input
              value={form.mailUser}
              onChange={set('mailUser')}
              placeholder="tucorreo@gmail.com"
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Contraseña / clave de aplicación
            </label>
            <input
              type="password"
              value={form.mailPassword}
              onChange={set('mailPassword')}
              placeholder={
                configured ? '•••••••• (guardada)' : 'clave de aplicación'
              }
              autoComplete="new-password"
              className={inputCls}
            />
          </div>
        </div>
        <p className="text-xs text-gray-400">
          Con Gmail usa una{' '}
          <b>contraseña de aplicación</b> (Cuenta de Google → Seguridad →
          Contraseñas de aplicaciones), no tu clave normal.{' '}
          <button
            type="button"
            onClick={usarGmail}
            className="font-medium text-orange-600 hover:underline"
          >
            Usar datos de Gmail
          </button>
        </p>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Button variant="primary" onClick={save} loading={saving}>
          Guardar
        </Button>
      </div>

      {/* Probar envío */}
      <div className="mt-4 rounded-xl border border-gray-100 bg-gray-50 p-3">
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Enviar un correo de prueba a:
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={testTo}
            onChange={(e) => setTestTo(e.target.value)}
            placeholder="correo@ejemplo.com"
            className={`${inputCls} flex-1`}
          />
          <Button variant="secondary" onClick={test} loading={testing}>
            Enviar prueba
          </Button>
        </div>
        <p className="mt-1 text-xs text-gray-400">
          Guarda primero, luego envía la prueba para confirmar que funciona.
        </p>
      </div>

      <AlertModal
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({})}
      />
    </div>
  );
}

// Días de la semana en el orden visible (Lun→Dom). La clave es el índice JS
// (0=Dom..6=Sáb), igual que usa la disponibilidad en el backend.
const WEEK_DAYS = [
  [1, 'Lunes'],
  [2, 'Martes'],
  [3, 'Miércoles'],
  [4, 'Jueves'],
  [5, 'Viernes'],
  [6, 'Sábado'],
  [0, 'Domingo'],
];

// Interruptor Abierto/Cerrado reutilizable (horario del día / excepción).
function OpenToggle({ open, onChange, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={open}
      aria-label={open ? 'Abierto' : 'Cerrado'}
      disabled={disabled}
      onClick={() => onChange(!open)}
      className={`relative inline-flex h-6 w-11 flex-none items-center rounded-full transition ${
        open ? 'bg-emerald-500' : 'bg-gray-300'
      } disabled:opacity-50`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
          open ? 'translate-x-5' : 'translate-x-0.5'
        }`}
      />
    </button>
  );
}

// Lista de horas (0..23) etiquetadas "HH:00" para los selectores.
const HOUR_OPTS = Array.from({ length: 24 }, (_, i) => i);
const hourLabel = (h) => `${String(h).padStart(2, '0')}:00`;

// Etiqueta legible de una fecha 'YYYY-MM-DD' (se construye en local para no
// correrse un día por zona horaria).
function dateLabelLocal(key) {
  const [y, m, d] = String(key).split('-').map(Number);
  if (!y || !m || !d) return key;
  const dt = new Date(y, m - 1, d);
  const s = dt.toLocaleDateString('es-CO', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const hoursSelCls =
  'rounded-lg border border-gray-200 px-2 py-1.5 text-sm focus:border-orange-400 focus:outline-none disabled:bg-gray-50 disabled:text-gray-400';

export function HoursCard({ initial }) {
  const [days, setDays] = useState(() => {
    const base = {};
    for (const [idx] of WEEK_DAYS) base[idx] = { open: 9, close: 20, closed: false };
    return base;
  });
  // Excepciones por fecha concreta (días especiales). { 'YYYY-MM-DD': {open,close,closed} }
  const [overrides, setOverrides] = useState({});
  // Formulario para agregar una excepción.
  const [exForm, setExForm] = useState({ date: '', open: 9, close: 20, closed: false });
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({});
  // Cada local maneja su propio horario. El administrador queda en su local (el
  // backend lo resuelve). El dueño elige la sede con el desplegable.
  const [viewLocal, setViewLocal] = useState('');
  // ¿La sede en pantalla tiene horario semanal PROPIO? (si no, hereda el general).
  const [hoursOwn, setHoursOwn] = useState(false);
  // Sede efectiva que resuelve el backend (el admin queda fijo en la suya aunque
  // no vea el selector). null = se está editando el horario GENERAL de la empresa.
  const [scopeLocal, setScopeLocal] = useState(null);

  const applyWeek = (wh, o = 9, c = 20) => {
    const next = {};
    for (const [idx] of WEEK_DAYS) {
      const d = wh && wh[idx];
      next[idx] = d
        ? { open: d.open ?? o, close: d.close ?? c, closed: !!d.closed }
        : { open: o, close: c, closed: false };
    }
    setDays(next);
  };

  const applyOverrides = (ov) => {
    const clean = {};
    if (ov && typeof ov === 'object') {
      for (const [k, v] of Object.entries(ov)) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !v) continue;
        clean[k] = {
          open: v.open ?? 9,
          close: v.close ?? 20,
          closed: !!v.closed,
        };
      }
    }
    setOverrides(clean);
  };

  useEffect(() => {
    if (!initial) return;
    applyWeek(initial.weekHours, initial.openHour ?? 9, initial.closeHour ?? 20);
    applyOverrides(initial.dateOverrides);
    setHoursOwn(!!initial.hoursOwn);
    setScopeLocal(initial.hoursLocalId ?? null);
  }, [initial]);

  // El dueño cambia de sede: recarga el horario y las excepciones de ESE local
  // (o las generales al elegir "General"). Se salta el primer render porque ya
  // se cargó desde `initial`.
  const firstLoad = useRef(true);
  useEffect(() => {
    if (firstLoad.current) {
      firstLoad.current = false;
      return;
    }
    getCompanySettings(viewLocal ? { localId: viewLocal } : {})
      .then((r) => {
        const d = r?.data || {};
        applyWeek(d.weekHours, d.openHour ?? 9, d.closeHour ?? 20);
        applyOverrides(d.dateOverrides);
        setHoursOwn(!!d.hoursOwn);
        setScopeLocal(d.hoursLocalId ?? null);
      })
      .catch(() => {});
  }, [viewLocal]);

  const setDay = (idx, patch) =>
    setDays((prev) => ({ ...prev, [idx]: { ...prev[idx], ...patch } }));

  // Copia el horario del lunes a todos los demás días (comodidad).
  const applyToAll = () => {
    const src = days[1];
    setDays((prev) => {
      const next = { ...prev };
      for (const [idx] of WEEK_DAYS) next[idx] = { ...src };
      return next;
    });
  };

  // Guarda SOLO las excepciones por fecha (días especiales) de la sede. NO envía
  // el horario semanal, para no "congelar" una sede que hereda el general.
  const persistOverrides = async (nextOverrides, okMsg) => {
    setSaving(true);
    try {
      const res = await updateCompanyHours({
        dateOverrides: nextOverrides,
        ...(viewLocal ? { localId: Number(viewLocal) } : {}),
      });
      const d = res?.data;
      if (d) applyOverrides(d.dateOverrides);
      setAlert({ type: 'success', message: okMsg || 'Guardado.' });
    } catch (e) {
      setAlert({ type: 'error', message: e.message || 'No se pudo guardar.' });
    } finally {
      setSaving(false);
    }
  };

  // Agregar un día especial guarda de inmediato (no se pierde al cambiar de sede).
  const addOverride = async () => {
    const key = exForm.date;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) {
      setAlert({ type: 'error', message: 'Elige una fecha para el día especial.' });
      return;
    }
    let open = Number(exForm.open) || 0;
    let close = Number(exForm.close) || 0;
    if (!exForm.closed && close <= open) close = Math.min(23, open + 1);
    const next = {
      ...overrides,
      [key]: { open, close, closed: !!exForm.closed },
    };
    setOverrides(next);
    setExForm({ date: '', open: 9, close: 20, closed: false });
    await persistOverrides(next, 'Día especial guardado.');
  };

  // Eliminar un día especial también persiste de inmediato.
  const removeOverride = async (key) => {
    const next = { ...overrides };
    delete next[key];
    setOverrides(next);
    await persistOverrides(next, 'Día especial eliminado.');
  };

  // Guardar el horario SEMANAL. En una sede concreta crea/actualiza SU horario
  // propio (deja de heredar el general); en "General" define el de la empresa.
  const save = async () => {
    setSaving(true);
    try {
      const res = await updateCompanyHours({
        weekHours: days,
        ...(viewLocal ? { localId: Number(viewLocal) } : {}),
      });
      const d = res?.data;
      if (d) {
        applyWeek(d.weekHours, d.openHour ?? 9, d.closeHour ?? 20);
        setHoursOwn(!!d.hoursOwn);
        setScopeLocal(d.hoursLocalId ?? null);
      }
      setAlert({
        type: 'success',
        message:
          (d ? d.hoursLocalId != null : !!viewLocal)
            ? 'Horario de esta sede actualizado.'
            : 'Horario general actualizado.',
      });
    } catch (e) {
      setAlert({ type: 'error', message: e.message || 'No se pudo guardar.' });
    } finally {
      setSaving(false);
    }
  };

  // Hace que esta sede vuelva a usar el horario general (borra el suyo propio).
  // El admin no ve el selector: el backend resuelve su sede sin enviar localId.
  const resetToGeneral = async () => {
    if (scopeLocal == null) return;
    setSaving(true);
    try {
      const res = await updateCompanyHours({
        resetWeekHours: true,
        ...(viewLocal ? { localId: Number(viewLocal) } : {}),
      });
      const d = res?.data;
      if (d) {
        applyWeek(d.weekHours, d.openHour ?? 9, d.closeHour ?? 20);
        setHoursOwn(!!d.hoursOwn);
        setScopeLocal(d.hoursLocalId ?? null);
      }
      setAlert({
        type: 'success',
        message: 'Esta sede ahora usa el horario general.',
      });
    } catch (e) {
      setAlert({ type: 'error', message: e.message || 'No se pudo guardar.' });
    } finally {
      setSaving(false);
    }
  };

  // Excepciones ordenadas por fecha ascendente para la lista.
  const overrideKeys = Object.keys(overrides).sort();

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <div className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-orange-50 text-orange-600">
            <ClockIcon className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-bold text-gray-800">Horario de atención</h2>
            <p className="text-sm text-gray-500">
              Cada sede maneja su propio horario. Define el de cada día (o ciérralo);
              solo se agendan citas dentro de estas horas.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:flex-none">
          <LocalFilter
            value={viewLocal}
            onChange={setViewLocal}
            allLabel="General"
          />
          <button
            type="button"
            onClick={applyToAll}
            className="rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-semibold text-gray-600 hover:border-orange-300 hover:text-orange-600"
          >
            Copiar lunes a todos
          </button>
        </div>
      </div>

      {/* ── Aviso de herencia General ↔ sede ── */}
      {scopeLocal == null ? (
        <p className="mt-4 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-500">
          Este es el horario <strong>general</strong>: aplica a todas las sedes
          que no tengan el suyo propio.
        </p>
      ) : hoursOwn ? (
        <div className="mt-4 flex flex-col gap-2 rounded-lg border border-orange-200 bg-orange-50/60 px-3 py-2 text-xs text-orange-700 sm:flex-row sm:items-center sm:justify-between">
          <span>Esta sede tiene su <strong>propio horario</strong> (no sigue al general).</span>
          <button
            type="button"
            onClick={resetToGeneral}
            disabled={saving}
            className="flex-none rounded-lg border border-orange-300 bg-white px-2.5 py-1.5 font-semibold text-orange-600 transition hover:bg-orange-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Usar horario general
          </button>
        </div>
      ) : (
        <p className="mt-4 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-500">
          Esta sede usa el <strong>horario general</strong>. Si guardas cambios
          aquí, pasará a tener su propio horario.
        </p>
      )}

      {/* ── Horario semanal ── */}
      <div className="mt-4 space-y-2">
        {WEEK_DAYS.map(([idx, label]) => {
          const d = days[idx] || { open: 9, close: 20, closed: false };
          const isOpen = !d.closed;
          return (
            <div
              key={idx}
              className={`flex flex-col gap-2 rounded-xl border p-3 transition sm:flex-row sm:items-center sm:gap-4 ${
                isOpen ? 'border-gray-100' : 'border-gray-100 bg-gray-50'
              }`}
            >
              <div className="flex items-center justify-between gap-3 sm:w-40 sm:flex-none">
                <span className="text-sm font-semibold text-gray-700">{label}</span>
                <OpenToggle
                  open={isOpen}
                  onChange={(v) => setDay(idx, { closed: !v })}
                />
              </div>
              {isOpen ? (
                <div className="flex items-center gap-2">
                  <select
                    aria-label={`${label} abre`}
                    value={d.open}
                    onChange={(e) => setDay(idx, { open: Number(e.target.value) })}
                    className={hoursSelCls}
                  >
                    {HOUR_OPTS.map((h) => (
                      <option key={h} value={h}>
                        {hourLabel(h)}
                      </option>
                    ))}
                  </select>
                  <span className="text-gray-400">a</span>
                  <select
                    aria-label={`${label} cierra`}
                    value={d.close}
                    onChange={(e) => setDay(idx, { close: Number(e.target.value) })}
                    className={hoursSelCls}
                  >
                    {HOUR_OPTS.map((h) => (
                      <option key={h} value={h}>
                        {hourLabel(h)}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <span className="text-sm font-medium text-gray-400">Cerrado</span>
              )}
            </div>
          );
        })}
      </div>

      {/* ── Días especiales (excepciones por fecha) ── */}
      <div className="mt-6 rounded-xl border border-dashed border-orange-200 bg-orange-50/40 p-4">
        <h3 className="text-sm font-bold text-gray-800">Días especiales</h3>
        <p className="mt-0.5 text-xs text-gray-500">
          Cambia el horario de una fecha puntual (festivos, jornadas especiales)
          sin afectar el resto de días. Mandan sobre el horario semanal solo ese día.
        </p>

        {/* Agregar excepción */}
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-end">
          <div className="flex flex-col">
            <label className="mb-1 text-[11px] font-medium text-gray-500">Fecha</label>
            <input
              type="date"
              value={exForm.date}
              onChange={(e) => setExForm((f) => ({ ...f, date: e.target.value }))}
              className="rounded-lg border border-gray-200 px-2 py-1.5 text-sm focus:border-orange-400 focus:outline-none"
            />
          </div>
          <label className="flex items-center gap-1.5 text-sm text-gray-600 sm:pb-2">
            <input
              type="checkbox"
              checked={exForm.closed}
              onChange={(e) =>
                setExForm((f) => ({ ...f, closed: e.target.checked }))
              }
              className="h-4 w-4 accent-orange-500"
            />
            Cerrado ese día
          </label>
          {!exForm.closed && (
            <div className="flex flex-col">
              <label className="mb-1 text-[11px] font-medium text-gray-500">Horario</label>
              <div className="flex items-center gap-2">
                <select
                  aria-label="Excepción abre"
                  value={exForm.open}
                  onChange={(e) =>
                    setExForm((f) => ({ ...f, open: Number(e.target.value) }))
                  }
                  className={hoursSelCls}
                >
                  {HOUR_OPTS.map((h) => (
                    <option key={h} value={h}>
                      {hourLabel(h)}
                    </option>
                  ))}
                </select>
                <span className="text-gray-400">a</span>
                <select
                  aria-label="Excepción cierra"
                  value={exForm.close}
                  onChange={(e) =>
                    setExForm((f) => ({ ...f, close: Number(e.target.value) }))
                  }
                  className={hoursSelCls}
                >
                  {HOUR_OPTS.map((h) => (
                    <option key={h} value={h}>
                      {hourLabel(h)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={addOverride}
            disabled={saving}
            className="rounded-lg bg-orange-500 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60 sm:ml-auto"
          >
            Agregar
          </button>
        </div>

        {/* Lista de excepciones */}
        {overrideKeys.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {overrideKeys.map((key) => {
              const ov = overrides[key];
              return (
                <li
                  key={key}
                  className="flex items-center justify-between gap-3 rounded-lg border border-gray-100 bg-white px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-700">
                      {dateLabelLocal(key)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {ov.closed
                        ? 'Cerrado'
                        : `${hourLabel(ov.open)} a ${hourLabel(ov.close)}`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeOverride(key)}
                    disabled={saving}
                    aria-label={`Quitar ${dateLabelLocal(key)}`}
                    className="flex-none rounded-lg p-1.5 text-gray-400 transition hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-3 text-xs text-gray-400">
            No hay días especiales configurados.
          </p>
        )}
      </div>

      <div className="mt-5">
        <Button variant="primary" onClick={save} loading={saving}>
          Guardar
        </Button>
      </div>
      <AlertModal type={alert.type} message={alert.message} onClose={() => setAlert({})} />
    </div>
  );
}

const THEMES = [
  {
    id: 'orange',
    name: 'Naranja',
    desc: 'El tema clásico de Pegazo.',
    colors: ['#fe6e00', '#fb923c', '#fbbf24'],
  },
  {
    id: 'blue',
    name: 'Azul',
    desc: 'Sobrio y corporativo.',
    colors: ['#3b82f6', '#60a5fa', '#38bdf8'],
  },
  {
    id: 'emerald',
    name: 'Esmeralda',
    desc: 'Fresco y natural.',
    colors: ['#10b981', '#34d399', '#2dd4bf'],
  },
  {
    id: 'rose',
    name: 'Rosa',
    desc: 'Cálido y moderno.',
    colors: ['#e11d48', '#fb7185', '#ec4899'],
  },
  {
    id: 'violet',
    name: 'Violeta',
    desc: 'Creativo y elegante.',
    colors: ['#7c3aed', '#a78bfa', '#d946ef'],
  },
  {
    id: 'cyan',
    name: 'Turquesa',
    desc: 'Vivo y tecnológico.',
    colors: ['#0891b2', '#22d3ee', '#0ea5e9'],
  },
  {
    id: 'graphite',
    name: 'Grafito',
    desc: 'Minimalista y elegante.',
    colors: ['#334155', '#475569', '#64748b'],
  },
  {
    id: 'indigo',
    name: 'Índigo',
    desc: 'Corporativo y profundo.',
    colors: ['#4f46e5', '#6366f1', '#818cf8'],
  },
  {
    id: 'wine',
    name: 'Vino',
    desc: 'Elegante y sofisticado.',
    colors: ['#9f1239', '#be123c', '#f59e0b'],
  },
  {
    id: 'midnight',
    name: 'Azul noche',
    desc: 'Azul oscuro elegante con dorado.',
    colors: ['#2f5581', '#4f73a1', '#d4af61'],
  },
  {
    id: 'teal',
    name: 'Verde azulado',
    desc: 'Sereno y profesional.',
    colors: ['#14b8a6', '#2dd4bf', '#5eead4'],
  },
  {
    id: 'gold',
    name: 'Oro',
    desc: 'Cálido y premium.',
    colors: ['#d97706', '#f59e0b', '#fbbf24'],
  },
  {
    id: 'forest',
    name: 'Bosque',
    desc: 'Verde profundo y sobrio.',
    colors: ['#3a7d3a', '#5a9d5a', '#8fbf8f'],
  },
  {
    id: 'coffee',
    name: 'Café',
    desc: 'Cálido y acogedor.',
    colors: ['#8a5e38', '#a67c52', '#cfa06a'],
  },
  {
    id: 'onyx',
    name: 'Ónix',
    desc: 'Negro elegante y minimalista.',
    colors: ['#3f424c', '#6b6d77', '#a9aab1'],
  },
];

function FontSettings() {
  const auth = useAuth();
  const usuario = auth?.usuario;
  const setUsuario = auth?.setUsuario;
  const [current, setCurrent] = useState(
    usuario?.local?.crmFont || usuario?.company?.crmFont || 'system',
  );
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({});
  // La apariencia es POR LOCAL. El admin edita la suya (el backend la resuelve);
  // el dueño elige la sede con el desplegable ('' = valor por defecto/empresa).
  const [viewLocal, setViewLocal] = useState('');
  const myLocalId = usuario?.localId ?? usuario?.local?.id ?? null;

  // Carga todas las fuentes para poder previsualizarlas en las tarjetas.
  useEffect(() => {
    if (typeof document === 'undefined') return;
    for (const f of CRM_FONTS) {
      const href = googleFontHref(f.id);
      if (!href) continue;
      if (document.querySelector(`link[data-crm-font-preview="${f.id}"]`))
        continue;
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      link.setAttribute('data-crm-font-preview', f.id);
      document.head.appendChild(link);
    }
  }, []);

  // Lee la fuente de la sede en contexto (al montar y al cambiar de sede).
  useEffect(() => {
    getCompanySettings({ localId: viewLocal })
      .then((r) => setCurrent(r?.data?.crmFont || 'system'))
      .catch(() => {});
  }, [viewLocal]);

  // Refleja en la sesión lo que el backend GUARDÓ (data.localId): si fue el
  // valor de empresa, actualiza company; si fue MI sede, actualiza mi local;
  // si fue otra sede, no toca mi panel.
  const setSessionFont = (fontId, savedLocal) => {
    if (!setUsuario || !usuario) return;
    let merged = null;
    if (savedLocal == null) {
      merged = { ...usuario, company: { ...usuario.company, crmFont: fontId } };
    } else if (String(savedLocal) === String(myLocalId)) {
      merged = { ...usuario, local: { ...(usuario.local || {}), crmFont: fontId } };
    }
    if (!merged) return;
    setUsuario(merged);
    localStorage.setItem('usuario', JSON.stringify(merged));
  };

  const apply = async (fontId) => {
    const prev = current;
    setCurrent(fontId);
    setSaving(true);
    try {
      const res = await updateCrmFont(fontId, viewLocal);
      setSessionFont(fontId, res?.data?.localId ?? null);
      setAlert({ type: 'success', message: 'Fuente actualizada.' });
    } catch (e) {
      setCurrent(prev);
      setAlert({ type: 'error', message: e.message || 'No se pudo guardar.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <div className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-orange-50 text-orange-600 text-lg font-bold">
            Aa
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-bold text-gray-800">Tipografía</h2>
            <p className="text-sm text-gray-500">
              Elige la fuente del panel. Cada sede tiene la suya; el cambio se
              aplica al instante.
            </p>
          </div>
        </div>
        <LocalFilter
          value={viewLocal}
          onChange={setViewLocal}
          allLabel="General"
          className="w-full rounded-xl border border-gray-200 px-4 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500 sm:w-auto"
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {CRM_FONTS.map((f) => {
          const active = current === f.id;
          return (
            <button
              key={f.id}
              onClick={() => apply(f.id)}
              disabled={saving}
              style={{ fontFamily: f.stack }}
              className={`relative rounded-xl border p-3 text-left transition ${
                active
                  ? 'border-orange-400 ring-2 ring-orange-500/30'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              {active && (
                <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-orange-500 text-white">
                  <CheckIcon className="h-3.5 w-3.5" />
                </span>
              )}
              <span className="block text-xl font-semibold text-gray-800">
                Ag
              </span>
              <span className="mt-0.5 block truncate text-sm text-gray-500">
                {f.name}
              </span>
            </button>
          );
        })}
      </div>

      <AlertModal
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({})}
      />
    </div>
  );
}

function ThemeSettings() {
  const auth = useAuth();
  const usuario = auth?.usuario;
  const setUsuario = auth?.setUsuario;
  const [current, setCurrent] = useState(
    usuario?.local?.crmTheme || usuario?.company?.crmTheme || 'orange',
  );
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({});
  // La apariencia es POR LOCAL. El admin edita la suya; el dueño elige la sede
  // ('' = valor por defecto de la empresa).
  const [viewLocal, setViewLocal] = useState('');
  const myLocalId = usuario?.localId ?? usuario?.local?.id ?? null;

  // Lee el tema de la sede en contexto (al montar y al cambiar de sede).
  useEffect(() => {
    getCompanySettings({ localId: viewLocal })
      .then((r) => setCurrent(r?.data?.crmTheme || 'orange'))
      .catch(() => {});
  }, [viewLocal]);

  // Refleja en la sesión lo que el backend GUARDÓ (data.localId): empresa → company;
  // mi sede → mi local; otra sede → no toca mi panel.
  const setSessionTheme = (themeId, savedLocal) => {
    if (!setUsuario || !usuario) return;
    let merged = null;
    if (savedLocal == null) {
      merged = { ...usuario, company: { ...usuario.company, crmTheme: themeId } };
    } else if (String(savedLocal) === String(myLocalId)) {
      merged = { ...usuario, local: { ...(usuario.local || {}), crmTheme: themeId } };
    }
    if (!merged) return;
    setUsuario(merged);
    localStorage.setItem('usuario', JSON.stringify(merged));
  };

  const apply = async (themeId) => {
    const prev = current;
    setCurrent(themeId);
    setSaving(true);
    try {
      const res = await updateCrmTheme(themeId, viewLocal);
      setSessionTheme(themeId, res?.data?.localId ?? null);
      setAlert({ type: 'success', message: 'Tema actualizado.' });
    } catch (e) {
      setCurrent(prev);
      setAlert({ type: 'error', message: e.message || 'No se pudo guardar.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <div className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-orange-50 text-orange-600">
            <SwatchIcon className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-bold text-gray-800">Tema de diseño</h2>
            <p className="text-sm text-gray-500">
              Elige los colores de tu panel. Cada sede tiene el suyo; el cambio se
              aplica al instante.
            </p>
          </div>
        </div>
        <LocalFilter
          value={viewLocal}
          onChange={setViewLocal}
          allLabel="General"
          className="w-full rounded-xl border border-gray-200 px-4 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500 sm:w-auto"
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {THEMES.map((t) => {
          const active = current === t.id;
          return (
            <button
              key={t.id}
              onClick={() => apply(t.id)}
              disabled={saving}
              className={`relative rounded-xl border p-3 text-left transition ${
                active
                  ? 'border-orange-400 ring-2 ring-orange-500/30'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              {active && (
                <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-orange-500 text-white">
                  <CheckIcon className="h-3.5 w-3.5" />
                </span>
              )}
              <div className="flex gap-1.5">
                {t.colors.map((c) => (
                  <span
                    key={c}
                    className="h-8 w-8 rounded-lg"
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
              <p className="mt-2 text-sm font-semibold text-gray-800">{t.name}</p>
              <p className="text-xs text-gray-500">{t.desc}</p>
            </button>
          );
        })}
      </div>

      <AlertModal
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({})}
      />
    </div>
  );
}

function FiscalCard({ initial }) {
  const [form, setForm] = useState({
    responsableIVA: false,
    preciosIncluyenIVA: true,
    defaultTaxRate: 19,
    businessName: '',
  });
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({});

  useEffect(() => {
    if (initial) {
      setForm({
        responsableIVA: !!initial.responsableIVA,
        preciosIncluyenIVA: initial.preciosIncluyenIVA ?? true,
        defaultTaxRate: Number(initial.defaultTaxRate ?? 19),
        businessName: initial.businessName || '',
      });
    }
  }, [initial]);

  const save = async () => {
    setSaving(true);
    try {
      await updateFiscal({
        responsableIVA: form.responsableIVA,
        preciosIncluyenIVA: form.preciosIncluyenIVA,
        defaultTaxRate: Number(form.defaultTaxRate) || 0,
        businessName: form.businessName,
      });
      setAlert({ type: 'success', message: 'Configuración fiscal guardada.' });
    } catch (e) {
      setAlert({ type: 'error', message: e.message || 'No se pudo guardar.' });
    } finally {
      setSaving(false);
    }
  };

  const numCls =
    'w-full rounded-xl border border-gray-200 px-4 py-2 text-sm focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20';

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-orange-50 text-orange-600">
          <ReceiptPercentIcon className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-800">Impuestos (IVA)</h2>
          <p className="text-sm text-gray-500">
            Si tu negocio cobra IVA, actívalo y el sistema desglosa la base y el
            IVA en cada factura.
          </p>
        </div>
      </div>

      <label className="mt-4 flex cursor-pointer items-center justify-between rounded-xl border border-gray-100 bg-gray-50 px-4 py-3">
        <span className="text-sm font-medium text-gray-700">
          Soy responsable de IVA
        </span>
        <input
          type="checkbox"
          checked={form.responsableIVA}
          onChange={(e) =>
            setForm((f) => ({ ...f, responsableIVA: e.target.checked }))
          }
          className="h-5 w-5 accent-orange-500"
        />
      </label>

      <div
        className={`mt-4 space-y-4 transition ${
          form.responsableIVA ? 'opacity-100' : 'pointer-events-none opacity-50'
        }`}
      >
        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-gray-100 px-4 py-3">
          <span className="text-sm font-medium text-gray-700">
            Los precios ya incluyen IVA
          </span>
          <input
            type="checkbox"
            checked={form.preciosIncluyenIVA}
            onChange={(e) =>
              setForm((f) => ({ ...f, preciosIncluyenIVA: e.target.checked }))
            }
            className="h-5 w-5 accent-orange-500"
          />
        </label>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            IVA por defecto (%)
          </label>
          <input
            type="number"
            min={0}
            max={100}
            value={form.defaultTaxRate}
            onChange={(e) =>
              setForm((f) => ({ ...f, defaultTaxRate: e.target.value }))
            }
            className={numCls}
          />
          <p className="mt-1 text-xs text-gray-400">
            Se aplica a los productos/servicios que no tengan un IVA propio (0,
            5 o 19% en Colombia).
          </p>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Razón social (para la factura)
          </label>
          <input
            type="text"
            value={form.businessName}
            onChange={(e) =>
              setForm((f) => ({ ...f, businessName: e.target.value }))
            }
            placeholder="Nombre legal de la empresa"
            className={numCls}
          />
        </div>
        <p className="rounded-lg bg-orange-50 px-3 py-2 text-xs text-orange-700">
          {form.preciosIncluyenIVA
            ? `Con precios que incluyen IVA, un producto de $100.000 se factura como base $${Math.round(100000 / (1 + (Number(form.defaultTaxRate) || 0) / 100)).toLocaleString('es-CO')} + IVA. El cliente sigue pagando $100.000.`
            : `Con precios sin IVA, a $100.000 se le suma el ${form.defaultTaxRate}% de IVA en la factura.`}
        </p>
      </div>

      <div className="mt-5">
        <Button variant="primary" onClick={save} loading={saving}>
          Guardar
        </Button>
      </div>

      <AlertModal
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({})}
      />
    </div>
  );
}

// Recordatorios de crédito (fiado): interruptor global + días de antelación.
// El aviso le llega al CLIENTE por correo; el botón "Recordar ahora" del módulo
// Créditos funciona aunque esto esté apagado.
function CreditRemindersCard({ initial }) {
  const [enabled, setEnabled] = useState(false);
  const [days, setDays] = useState(1);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({});

  useEffect(() => {
    if (initial) {
      setEnabled(!!initial.creditRemindersEnabled);
      setDays(
        initial.creditReminderDaysBefore != null
          ? Number(initial.creditReminderDaysBefore)
          : 1,
      );
    }
  }, [initial]);

  const save = async (patch) => {
    setSaving(true);
    try {
      const res = await updateCreditReminders(patch);
      const d = res?.data || {};
      if (d.creditRemindersEnabled != null)
        setEnabled(!!d.creditRemindersEnabled);
      if (d.creditReminderDaysBefore != null)
        setDays(Number(d.creditReminderDaysBefore));
      setAlert({ type: 'success', message: 'Preferencia guardada.' });
    } catch (e) {
      setAlert({ type: 'error', message: e.message || 'No se pudo guardar.' });
    } finally {
      setSaving(false);
    }
  };

  const toggle = (val) => {
    setEnabled(val);
    save({ creditRemindersEnabled: val });
  };

  const saveDays = () => {
    const v = Math.min(60, Math.max(0, Math.floor(Number(days) || 0)));
    setDays(v);
    save({ creditReminderDaysBefore: v });
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-orange-50 text-orange-600">
          <BellAlertIcon className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-800">
            Recordatorios de crédito
          </h2>
          <p className="text-sm text-gray-500">
            Si lo activas, a tus clientes con <b>ventas a crédito (fiado)</b> les
            llega, al momento de hacer la venta, un <b>correo con el detalle de
            su crédito</b> (lo que lleva, total, recargo, cuota inicial, plan de
            cuotas y saldo). Después les llega un <b>recordatorio de la cuota</b>
            por vencer y, si se atrasan, otro avisando que está <b>vencida</b>.
            Todo sale con el nombre y el color de tu negocio. Solo se envía a
            clientes que tengan correo registrado.
          </p>
        </div>
      </div>

      <label className="mt-4 flex cursor-pointer items-center justify-between rounded-xl border border-gray-100 bg-gray-50 px-4 py-3">
        <span className="text-sm font-medium text-gray-700">
          Enviar recordatorios automáticos por correo
        </span>
        <input
          type="checkbox"
          checked={enabled}
          disabled={saving}
          onChange={(e) => toggle(e.target.checked)}
          className="h-5 w-5 accent-orange-500"
        />
      </label>

      {enabled && (
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-gray-100 bg-white px-4 py-3">
          <span className="text-sm text-gray-600">Avisar</span>
          <input
            type="number"
            min={0}
            max={60}
            value={days}
            disabled={saving}
            onChange={(e) => setDays(e.target.value)}
            onBlur={saveDays}
            className="w-16 rounded-lg border border-gray-200 px-2 py-1 text-center text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
          <span className="text-sm text-gray-600">
            {Number(days) === 1 ? 'día antes' : 'días antes'} del vencimiento de
            cada cuota.
          </span>
        </div>
      )}

      <p className="mt-2 text-xs text-gray-400">
        {enabled
          ? 'Activado: el envío se hace una vez al día de forma automática. También puedes usar “Recordar ahora” en el módulo Créditos.'
          : 'Desactivado: no se envían correos automáticos. Aun así puedes enviar recordatorios manuales desde el módulo Créditos.'}
      </p>

      <AlertModal
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({})}
      />
    </div>
  );
}

// Notificaciones al CLIENTE, POR LOCAL. Recordatorios: para todos los negocios
// (citas por correo/WhatsApp, fiado por correo). Confirmaciones: solo citas
// (WhatsApp 1h antes, con enlace). Los mensajes de WhatsApp salen del número
// central de Pegazo, igual que las confirmaciones de pedido, así que cada sede
// puede seguir usando su propia app de WhatsApp Business con normalidad.
function NotifyToggle({ label, hint, checked, disabled, onChange }) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-xl border border-gray-100 bg-gray-50 px-4 py-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-gray-700">{label}</p>
        {hint && <p className="mt-0.5 text-xs text-gray-400">{hint}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 inline-flex h-6 w-11 flex-none items-center rounded-full transition ${
          checked ? 'bg-orange-500' : 'bg-gray-300'
        } disabled:opacity-50`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
            checked ? 'translate-x-5' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );
}

function NotificationSettingsCard({ isServices, isLender }) {
  const [localId, setLocalId] = useState(null);
  const [locals, setLocals] = useState([]);
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({});

  const load = async (lid) => {
    setLoading(true);
    try {
      const res = await getNotifySettings(lid);
      const d = res?.data || {};
      setLocalId(d.localId ?? null);
      setLocals(d.locals || []);
      setConfig(d.config || null);
    } catch (e) {
      setAlert({ type: 'error', message: e.message || 'No se pudo cargar.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const changeLocal = (lid) => {
    setLocalId(lid);
    load(lid);
  };

  // Guarda un parche parcial y refleja la config efectiva que devuelve el back.
  const patch = async (group, key, value) => {
    // Optimista: refleja de inmediato.
    setConfig((prev) => ({
      ...prev,
      [group]: { ...(prev?.[group] || {}), [key]: value },
    }));
    setSaving(true);
    try {
      const res = await updateNotifySettings(localId, {
        [group]: { [key]: value },
      });
      const d = res?.data || {};
      if (d.config) setConfig(d.config);
      setAlert({ type: 'success', message: 'Preferencia guardada.' });
    } catch (e) {
      setAlert({ type: 'error', message: e.message || 'No se pudo guardar.' });
      load(localId); // revertir al estado real
    } finally {
      setSaving(false);
    }
  };

  const appt = config?.appointments || {};
  const credits = config?.credits || {};

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm lg:col-span-2">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <div className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-orange-50 text-orange-600">
            <BellAlertIcon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-gray-800">
              Recordatorios y confirmaciones
            </h2>
            <p className="text-sm text-gray-500">
              Qué se le envía automáticamente al cliente. Cada sede tiene su
              propia configuración. Los mensajes de WhatsApp salen del número de
              Pegazo, así que puedes seguir usando tu WhatsApp Business normal.
            </p>
          </div>
        </div>
        {/* Selector de sede: la config es POR LOCAL. */}
        {locals.length > 1 && (
          <select
            value={localId ?? ''}
            onChange={(e) => changeLocal(Number(e.target.value))}
            className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-orange-400 focus:outline-none sm:w-auto"
          >
            {locals.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-gray-400">Cargando…</p>
      ) : !config ? (
        <p className="mt-6 text-sm text-gray-400">
          No hay una sede para configurar.
        </p>
      ) : (
        <div className="mt-5 space-y-6">
          {/* ───── Recordatorios (todos los negocios) ───── */}
          <div>
            <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-gray-500">
              Recordatorios
            </h3>
            <div className="space-y-2">
              {isServices && (
                <>
                  <NotifyToggle
                    label="Citas · WhatsApp (24 h antes)"
                    hint="Le recordamos la cita al cliente un día antes por WhatsApp."
                    checked={appt.waReminder !== false}
                    disabled={saving}
                    onChange={(v) => patch('appointments', 'waReminder', v)}
                  />
                  <NotifyToggle
                    label="Citas · Correo"
                    hint="Recordatorio por correo faltando 1, 2 o 3 días para la cita."
                    checked={appt.emailReminder !== false}
                    disabled={saving}
                    onChange={(v) => patch('appointments', 'emailReminder', v)}
                  />
                </>
              )}
              {!isLender && (
                <NotifyToggle
                  label="Fiado · Correo"
                  hint="Aviso de la cuota por vencer (y de las vencidas) a clientes con correo."
                  checked={credits.emailReminder !== false}
                  disabled={saving}
                  onChange={(v) => patch('credits', 'emailReminder', v)}
                />
              )}
              {!isServices && isLender && (
                <p className="text-xs text-gray-400">
                  No hay recordatorios disponibles para este tipo de negocio.
                </p>
              )}
            </div>
          </div>

          {/* ───── Confirmaciones (solo citas) ───── */}
          {isServices && (
            <div>
              <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-gray-500">
                Confirmaciones
              </h3>
              <NotifyToggle
                label="Citas · WhatsApp (1 h antes)"
                hint="Le enviamos un enlace por WhatsApp para que confirme su asistencia una hora antes."
                checked={appt.waConfirm !== false}
                disabled={saving}
                onChange={(v) => patch('appointments', 'waConfirm', v)}
              />
            </div>
          )}
        </div>
      )}

      <AlertModal
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({})}
      />
    </div>
  );
}

function CashPolicyCard({ initial }) {
  const auth = useAuth();
  const usuario = auth?.usuario;
  const setUsuario = auth?.setUsuario;
  const [enabled, setEnabled] = useState(false);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({});

  useEffect(() => {
    if (initial) setEnabled(!!initial.requireCashOpen);
  }, [initial]);

  const toggle = async (val) => {
    const prev = enabled;
    setEnabled(val);
    setSaving(true);
    try {
      await updateCashPolicy(val);
      // Refleja el cambio en la sesión para que el POS/aviso reaccionen.
      if (setUsuario && usuario) {
        const merged = {
          ...usuario,
          company: { ...usuario.company, requireCashOpen: val },
        };
        setUsuario(merged);
        localStorage.setItem('usuario', JSON.stringify(merged));
      }
      setAlert({ type: 'success', message: 'Preferencia guardada.' });
    } catch (e) {
      setEnabled(prev);
      setAlert({ type: 'error', message: e.message || 'No se pudo guardar.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-orange-50 text-orange-600">
          <CalculatorIcon className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-800">
            Abrir el día para vender
          </h2>
          <p className="text-sm text-gray-500">
            Si lo activas, no se podrá facturar sin haber <b>abierto la caja del
            día</b> en la sede. Además, obliga a <b>cerrar el día anterior</b>{' '}
            antes de vender. Ideal para llevar el control diario del efectivo y
            que el arqueo siempre cuadre.
          </p>
        </div>
      </div>

      <label className="mt-4 flex cursor-pointer items-center justify-between rounded-xl border border-gray-100 bg-gray-50 px-4 py-3">
        <span className="text-sm font-medium text-gray-700">
          Exigir apertura de caja para vender
        </span>
        <input
          type="checkbox"
          checked={enabled}
          disabled={saving}
          onChange={(e) => toggle(e.target.checked)}
          className="h-5 w-5 accent-orange-500"
        />
      </label>

      <p className="mt-2 text-xs text-gray-400">
        {enabled
          ? 'Activado: el cajero debe “Abrir el día” en Caja antes de poder facturar.'
          : 'Desactivado: se puede vender en cualquier momento, sin abrir caja.'}
      </p>

      <AlertModal
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({})}
      />
    </div>
  );
}

// Base contable de los reportes: caja (solo cobrado/pagado) o causación
// (la venta cuenta al emitirse, incluye fiado). Lo elige el dueño.
// Interruptor para activar la sección "Contabilidad" (activos y, a futuro, plan
// de cuentas / estados financieros). El plan (Altura+) decide si queda
// desbloqueada; aquí el dueño simplemente la enciende o apaga.
function AccountingSectionCard({ initial }) {
  const auth = useAuth();
  const usuario = auth?.usuario;
  const setUsuario = auth?.setUsuario;
  const [enabled, setEnabled] = useState(false);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({});

  useEffect(() => {
    setEnabled(!!initial?.accountingEnabled);
  }, [initial]);

  const toggle = async () => {
    const next = !enabled;
    setEnabled(next);
    setSaving(true);
    try {
      await updateAccountingEnabled(next);
      if (setUsuario && usuario) {
        const merged = {
          ...usuario,
          company: { ...usuario.company, accountingEnabled: next },
        };
        setUsuario(merged);
        localStorage.setItem('usuario', JSON.stringify(merged));
      }
      setAlert({
        type: 'success',
        message: next
          ? 'Contabilidad activada. Ya ves la sección en el menú.'
          : 'Contabilidad desactivada.',
      });
    } catch (e) {
      setEnabled(!next);
      setAlert({ type: 'error', message: e.message || 'No se pudo guardar.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-orange-50 text-orange-600">
            <CalculatorIcon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-800">Contabilidad</h2>
            <p className="text-sm text-gray-500">
              Activa la sección de Contabilidad en tu menú: activos, libros,
              estados financieros, impuestos y calendario tributario. Si enlazas
              un contador, él lleva el detalle y tú ves solo un resumen simple.
            </p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          disabled={saving}
          onClick={toggle}
          className={`relative mt-1 inline-flex h-6 w-11 flex-none items-center rounded-full transition ${
            enabled ? 'bg-orange-500' : 'bg-gray-300'
          } disabled:opacity-50`}
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
              enabled ? 'translate-x-5' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>

      <AlertModal
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({})}
      />
    </div>
  );
}

// Enlazar el contador (por su llave) para que lleve la contabilidad. Solo se
// muestra cuando la Contabilidad está activada.
function AccountantLinkCard() {
  const [key, setKey] = useState('');
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(false);
  const [alert, setAlert] = useState({});

  const load = async () => {
    try {
      const res = await getLinkedAccountants();
      setRows(res?.data || []);
    } catch {
      /* noop */
    }
  };
  useEffect(() => {
    load();
  }, []);

  const doLink = async () => {
    const k = key.trim().toUpperCase();
    if (!k) return;
    setBusy(true);
    try {
      const res = await linkAccountant(k);
      setAlert({
        type: 'success',
        message: `Enlazado con ${res?.data?.name || 'el contador'}.`,
      });
      setKey('');
      load();
    } catch (e) {
      setAlert({ type: 'error', message: e.message || 'No se pudo enlazar.' });
    } finally {
      setBusy(false);
    }
  };

  const doUnlink = async (id) => {
    setBusy(true);
    try {
      await unlinkAccountant(id);
      load();
    } catch (e) {
      setAlert({ type: 'error', message: e.message || 'No se pudo quitar.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-orange-50 text-orange-600">
          <KeyIcon className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-800">Tu contador</h2>
          <p className="text-sm text-gray-500">
            Pega la llave que te comparte tu contador (registrado en Pegazo) para
            que lleve tu contabilidad. Podrá ver tus libros y estados.
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-2">
        <input
          value={key}
          onChange={(e) => setKey(e.target.value.toUpperCase())}
          placeholder="Ej: PZ-6RLE2A6U"
          className="flex-1 rounded-xl border border-gray-200 px-3 py-2 font-mono text-sm uppercase focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
        />
        <Button variant="primary" onClick={doLink} loading={busy}>
          Enlazar
        </Button>
      </div>

      {rows.length > 0 && (
        <ul className="mt-4 space-y-2">
          {rows.map((r) => (
            <li
              key={r.accountantId}
              className="flex items-center justify-between rounded-xl border border-gray-100 px-3 py-2"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-gray-800">
                  {r.name}
                </p>
                <p className="text-[11px] text-gray-400">
                  {r.email} · {r.accountantKey}
                </p>
              </div>
              <button
                onClick={() => doUnlink(r.accountantId)}
                disabled={busy}
                title="Quitar"
                className="flex-none rounded-lg border border-gray-200 p-2 text-gray-400 hover:bg-red-50 hover:text-red-500"
              >
                <TrashIcon className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <AlertModal type={alert.type} message={alert.message} onClose={() => setAlert({})} />
    </div>
  );
}

function AccountingBasisCard({ initial }) {
  const auth = useAuth();
  const usuario = auth?.usuario;
  const setUsuario = auth?.setUsuario;
  const [basis, setBasis] = useState('CASH');
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({});

  useEffect(() => {
    if (initial?.accountingBasis) setBasis(initial.accountingBasis);
  }, [initial]);

  const change = async (val) => {
    const prev = basis;
    setBasis(val);
    setSaving(true);
    try {
      await updateAccountingBasis(val);
      if (setUsuario && usuario) {
        const merged = {
          ...usuario,
          company: { ...usuario.company, accountingBasis: val },
        };
        setUsuario(merged);
        localStorage.setItem('usuario', JSON.stringify(merged));
      }
      setAlert({ type: 'success', message: 'Base contable guardada.' });
    } catch (e) {
      setBasis(prev);
      setAlert({ type: 'error', message: e.message || 'No se pudo guardar.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-orange-50 text-orange-600">
          <CalculatorIcon className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-800">Base contable</h2>
          <p className="text-sm text-gray-500">
            Define cómo se cuenta la plata en tus reportes y utilidad.
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {[
          ['CASH', 'Base caja', 'Cuenta solo lo cobrado y lo pagado. El fiado entra cuando lo cobras.'],
          ['ACCRUAL', 'Base causación', 'La venta cuenta al emitirse (incluye fiado). Los ingresos se reconocen aunque no se hayan cobrado.'],
        ].map(([val, title, desc]) => (
          <button
            key={val}
            type="button"
            disabled={saving}
            onClick={() => change(val)}
            className={`rounded-xl border p-3 text-left transition ${
              basis === val
                ? 'border-orange-300 bg-orange-50 ring-1 ring-orange-300'
                : 'border-gray-200 hover:bg-gray-50'
            }`}
          >
            <p className="text-sm font-semibold text-gray-800">{title}</p>
            <p className="mt-0.5 text-xs text-gray-500">{desc}</p>
          </button>
        ))}
      </div>

      <AlertModal
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({})}
      />
    </div>
  );
}

// Cierre de periodo: fija la fecha hasta la que los libros quedan congelados
// (no se puede crear/editar ventas ni gastos anteriores). Reabrible por el dueño.
function BooksCloseCard({ initial }) {
  const auth = useAuth();
  const usuario = auth?.usuario;
  const setUsuario = auth?.setUsuario;
  const [date, setDate] = useState('');
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({});

  const closedUntil = usuario?.company?.booksClosedUntil;

  useEffect(() => {
    if (initial?.booksClosedUntil) {
      setDate(String(initial.booksClosedUntil).slice(0, 10));
    }
  }, [initial]);

  const save = async (value) => {
    setSaving(true);
    try {
      await updateBooksClose(value);
      if (setUsuario && usuario) {
        const merged = {
          ...usuario,
          company: {
            ...usuario.company,
            booksClosedUntil: value ? new Date(value).toISOString() : null,
          },
        };
        setUsuario(merged);
        localStorage.setItem('usuario', JSON.stringify(merged));
      }
      setAlert({
        type: 'success',
        message: value ? 'Periodo cerrado.' : 'Periodo reabierto.',
      });
      if (!value) setDate('');
    } catch (e) {
      setAlert({ type: 'error', message: e.message || 'No se pudo guardar.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-orange-50 text-orange-600">
          <CalculatorIcon className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-800">
            Cierre de periodo
          </h2>
          <p className="text-sm text-gray-500">
            Congela tus libros hasta una fecha: no se podrán crear ni editar
            ventas ni gastos anteriores o iguales a ese día. Tú lo puedes
            reabrir cuando quieras.
          </p>
        </div>
      </div>

      {closedUntil && (
        <div className="mt-3 rounded-xl border border-amber-100 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Libros cerrados hasta el{' '}
          <b>{new Date(closedUntil).toLocaleDateString('es-CO')}</b>.
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-end gap-2">
        <div className="flex flex-col">
          <label className="mb-1 text-xs font-semibold uppercase text-gray-500">
            Cerrar hasta
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-xl border border-gray-200 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="button"
          disabled={saving || !date}
          onClick={() => save(date)}
          className="rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
        >
          Cerrar periodo
        </button>
        {closedUntil && (
          <button
            type="button"
            disabled={saving}
            onClick={() => save(null)}
            className="rounded-xl border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Reabrir
          </button>
        )}
      </div>

      <AlertModal
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({})}
      />
    </div>
  );
}

function LoyaltySettings() {
  const [form, setForm] = useState({
    loyaltyEnabled: false,
    loyaltyTier1Visits: 4,
    loyaltyTier1Percent: 50,
    loyaltyTier2Visits: 8,
    loyaltyTier2Percent: 100,
    loyaltyMaxDays: 25,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({});

  useEffect(() => {
    (async () => {
      try {
        const res = await getCompanySettings();
        const d = res?.data;
        if (d) {
          setForm({
            loyaltyEnabled: !!d.loyaltyEnabled,
            loyaltyTier1Visits: d.loyaltyTier1Visits ?? 4,
            loyaltyTier1Percent: d.loyaltyTier1Percent ?? 50,
            loyaltyTier2Visits: d.loyaltyTier2Visits ?? 8,
            loyaltyTier2Percent: d.loyaltyTier2Percent ?? 100,
            loyaltyMaxDays: d.loyaltyMaxDays ?? 25,
          });
        }
      } catch {
        /* ignora */
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async () => {
    setSaving(true);
    try {
      await updateLoyalty({
        loyaltyEnabled: form.loyaltyEnabled,
        loyaltyTier1Visits: Number(form.loyaltyTier1Visits) || 4,
        loyaltyTier1Percent: Number(form.loyaltyTier1Percent) || 0,
        loyaltyTier2Visits: Number(form.loyaltyTier2Visits) || 8,
        loyaltyTier2Percent: Number(form.loyaltyTier2Percent) || 0,
        loyaltyMaxDays: Number(form.loyaltyMaxDays) || 25,
      });
      setAlert({ type: 'success', message: 'Fidelización actualizada.' });
    } catch (e) {
      setAlert({ type: 'error', message: e.message || 'No se pudo guardar.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-gray-400">Cargando configuración…</p>;
  }

  const numCls =
    'w-full rounded-xl border border-gray-200 px-4 py-2 text-sm focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20';

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-orange-50 text-orange-600">
          <GiftIcon className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-800">Fidelización</h2>
          <p className="text-sm text-gray-500">
            Premia a tus clientes frecuentes con descuentos en dos escalones de
            visitas.
          </p>
        </div>
      </div>

      <label className="mt-4 flex cursor-pointer items-center justify-between rounded-xl border border-gray-100 bg-gray-50 px-4 py-3">
        <span className="text-sm font-medium text-gray-700">
          Activar fidelización
        </span>
        <input
          type="checkbox"
          checked={form.loyaltyEnabled}
          onChange={(e) =>
            setForm((f) => ({ ...f, loyaltyEnabled: e.target.checked }))
          }
          className="h-5 w-5 accent-orange-500"
        />
      </label>

      <div
        className={`mt-4 space-y-4 transition ${
          form.loyaltyEnabled ? 'opacity-100' : 'pointer-events-none opacity-50'
        }`}
      >
        {/* Escalón 1 */}
        <div className="rounded-xl border border-gray-100 p-3">
          <p className="mb-2 text-xs font-semibold uppercase text-gray-400">
            Primer escalón
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                En la visita #
              </label>
              <input type="number" min={1} value={form.loyaltyTier1Visits} onChange={set('loyaltyTier1Visits')} className={numCls} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Descuento (%)
              </label>
              <input type="number" min={0} max={100} value={form.loyaltyTier1Percent} onChange={set('loyaltyTier1Percent')} className={numCls} />
            </div>
          </div>
        </div>

        {/* Escalón 2 */}
        <div className="rounded-xl border border-gray-100 p-3">
          <p className="mb-2 text-xs font-semibold uppercase text-gray-400">
            Segundo escalón (reinicia el ciclo)
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                En la visita #
              </label>
              <input type="number" min={1} value={form.loyaltyTier2Visits} onChange={set('loyaltyTier2Visits')} className={numCls} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Descuento (%)
              </label>
              <input type="number" min={0} max={100} value={form.loyaltyTier2Percent} onChange={set('loyaltyTier2Percent')} className={numCls} />
            </div>
          </div>
        </div>

        {/* Ventana de días */}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Máximo de días entre visitas
          </label>
          <input type="number" min={1} value={form.loyaltyMaxDays} onChange={set('loyaltyMaxDays')} className={numCls} />
          <p className="mt-1 text-xs text-gray-400">
            Si el cliente se demora más de estos días en volver, la racha se
            reinicia y empieza de cero.
          </p>
        </div>

        <p className="rounded-lg bg-orange-50 px-3 py-2 text-xs text-orange-700">
          En la visita <b>#{form.loyaltyTier1Visits}</b> el cliente recibe{' '}
          <b>{form.loyaltyTier1Percent}%</b> de descuento; en la visita{' '}
          <b>#{form.loyaltyTier2Visits}</b>, <b>{form.loyaltyTier2Percent}%</b>{' '}
          (y el ciclo vuelve a empezar). Debe volver dentro de{' '}
          <b>{form.loyaltyMaxDays} días</b> para no perder la racha.
        </p>
      </div>

      <div className="mt-5">
        <Button variant="primary" onClick={save} loading={saving}>
          Guardar
        </Button>
      </div>

      <AlertModal
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({})}
      />
    </div>
  );
}

// Encabezado + rejilla de una sección de configuración (agrupa tarjetas por
// módulo para que el dueño encuentre todo organizado).
function SettingsSection({ id, icon: Icon, title, subtitle, children }) {
  return (
    <section id={id} className="scroll-mt-24">
      <div className="mb-3 flex items-center gap-2.5">
        <span className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-orange-50 text-orange-600">
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h2 className="text-sm font-bold uppercase tracking-wide text-gray-700">
            {title}
          </h2>
          {subtitle && <p className="text-xs text-gray-400">{subtitle}</p>}
        </div>
      </div>
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
        {children}
      </div>
    </section>
  );
}

export default function Settings() {
  const auth = useAuth();
  const usuario = auth?.usuario;
  const [settings, setSettings] = useState(null);
  const isServices = isServicesBusiness(usuario);
  // ¿La empresa tiene el módulo de fidelización? (independiente de si maneja
  // citas). Así verticales como Guarda cascos pueden activarla aunque no sean de
  // servicios. Si es de servicios, la config va dentro de "Citas y fidelización".
  const hasLoyalty = effectiveModules(usuario).includes('loyalty');
  const showLoyaltyTab = hasLoyalty && !isServices;
  // Préstamos (tipo FINANCIERA): toda su configuración vive aquí, en una sola
  // pestaña, para que el cliente no tenga que buscarla en varios módulos.
  const hasPrestamos = effectiveModules(usuario).includes('prestamos');
  const isLender = hasPrestamos && !effectiveModules(usuario).includes('sales');
  // La configuración del CRM solo la maneja el dueño o el administrador.
  const canConfig = ['SUPER_ADMIN', 'ADMIN'].includes(usuario?.role);
  // El DUEÑO ve toda la configuración de la empresa. El ADMINISTRADOR solo puede
  // tocar lo de SU local: Apariencia y Citas y fidelización (incluye su horario).
  const isOwner = usuario?.role === 'SUPER_ADMIN';
  const [tab, setTab] = useState(isOwner ? 'empresa' : 'apariencia');

  useEffect(() => {
    const h = typeof window !== 'undefined' ? window.location.hash.replace('#', '') : '';
    if (h && ['empresa', 'apariencia', 'notificaciones', 'ventas', 'prestamos', 'impuestos', 'contabilidad', 'citas', 'fidelizacion'].includes(h)) setTab(h);
  }, []);

  useEffect(() => {
    if (!canConfig) return;
    getCompanySettings()
      .then((r) => setSettings(r?.data || null))
      .catch(() => setSettings(null));
  }, [canConfig]);

  return (
    <RoleGuard allowedRoles={ALL_EXCEPT_BARBER}>
      <div className="w-full p-2 sm:p-4">
        <div className="mb-4 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <h1 className="text-xl font-semibold text-gray-800 md:text-2xl">
            Configuraciones
          </h1>
        </div>

        {!canConfig ? (
          <div className="mx-auto mt-10 max-w-md rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
              <LockClosedIcon className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold text-gray-800">
              No tienes acceso a la configuración
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              La configuración del negocio solo la puede modificar el dueño o el
              administrador. Si necesitas un cambio, <b>solicítalo al
              administrador</b>.
            </p>
          </div>
        ) : (
          <>
            {/* Tabs de configuración (como la tienda online) */}
            <div className="mb-6 flex gap-1 overflow-x-auto rounded-xl border border-gray-200 bg-white p-1 shadow-sm">
              {[
                ['empresa', 'Mi empresa'],
                ['apariencia', 'Apariencia'],
                ['notificaciones', 'Notificaciones'],
                ['ventas', isLender ? 'Caja' : 'Ventas y caja'],
                ...(hasPrestamos ? [['prestamos', 'Préstamos y cobranza']] : []),
                ['impuestos', 'Impuestos'],
                ['contabilidad', 'Contabilidad'],
                ...(isServices ? [['citas', 'Citas y fidelización']] : []),
                ...(showLoyaltyTab ? [['fidelizacion', 'Fidelización']] : []),
              ]
                // El administrador solo ve Apariencia y Citas y fidelización.
                .filter(
                  ([id]) =>
                    isOwner ||
                    ['apariencia', 'notificaciones', 'citas', 'fidelizacion'].includes(id),
                )
                .map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition ${
                    tab === id
                      ? 'bg-orange-500 text-white'
                      : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div>
              {/* ── Mi empresa ── */}
              {tab === 'empresa' && (
                <SettingsSection
                  id="empresa"
                  icon={BuildingStorefrontIcon}
                  title="Mi empresa"
                  subtitle="Identidad, contacto y cómo se llaman las cosas en tu negocio."
                >
                  <CompanyProfileCard initial={settings} />
                  <div className="lg:col-span-2">
                    <TerminologyCard initial={settings} />
                  </div>
                </SettingsSection>
              )}

              {/* ── Apariencia ── */}
              {tab === 'apariencia' && (
                <SettingsSection
                  id="apariencia"
                  icon={SwatchIcon}
                  title="Apariencia"
                  subtitle="El color y la tipografía de tu panel."
                >
                  <ThemeSettings />
                  <div className="lg:col-span-2">
                    <FontSettings />
                  </div>
                </SettingsSection>
              )}

              {/* ── Notificaciones ── */}
              {tab === 'notificaciones' && (
                <SettingsSection
                  id="notificaciones"
                  icon={BellAlertIcon}
                  title="Notificaciones"
                  subtitle="Recordatorios y confirmaciones al cliente, por sede y por canal."
                >
                  <NotificationSettingsCard
                    isServices={isServices}
                    isLender={isLender}
                  />
                </SettingsSection>
              )}

              {/* ── Ventas y caja ── */}
              {tab === 'ventas' && (
                <SettingsSection
                  id="ventas"
                  icon={BanknotesIcon}
                  title="Ventas y caja"
                  subtitle="Reglas para vender y manejar la caja."
                >
                  <CashPolicyCard initial={settings} />
                  {!isLender && <CreditRemindersCard initial={settings} />}
                </SettingsSection>
              )}

              {/* ── Préstamos y cobranza (tipo FINANCIERA) ── */}
              {tab === 'prestamos' && hasPrestamos && (
                <SettingsSection
                  id="prestamos"
                  icon={BanknotesIcon}
                  title="Préstamos y cobranza"
                  subtitle="Tasa y mora por defecto, gracia, aprobación, días sin cobro, recordatorios al cliente y alertas al equipo."
                >
                  <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm lg:col-span-2">
                    <LoanSettingsForm />
                  </div>
                  <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                    <h3 className="text-sm font-bold text-gray-800">Productos de crédito</h3>
                    <p className="mt-1 text-xs text-gray-500">
                      Tus líneas de crédito (ej. Microcrédito 3 % mensual, Paga diario): cada una con su tasa, mora, frecuencia, plazos y montos. Un cliente puede tener una tasa propia por encima del producto.
                    </p>
                    <Link href="/dashboard/prestamos/productos" className="mt-3 inline-block text-sm font-semibold text-orange-600 hover:underline">
                      Administrar productos de crédito →
                    </Link>
                  </div>
                  <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                    <h3 className="text-sm font-bold text-gray-800">Cobradores y comisiones</h3>
                    <p className="mt-1 text-xs text-gray-500">
                      Crea usuarios con rol <b>Cobrador</b> y define su % de comisión sobre lo que recauda. Asigna la cartera desde cada préstamo o desde el perfil crediticio del cliente.
                    </p>
                    <Link href="/dashboard/users" className="mt-3 inline-block text-sm font-semibold text-orange-600 hover:underline">
                      Ir a usuarios y roles →
                    </Link>
                  </div>
                </SettingsSection>
              )}

              {/* ── Impuestos ── */}
              {tab === 'impuestos' && (
                <SettingsSection
                  id="impuestos"
                  icon={ReceiptPercentIcon}
                  title="Impuestos"
                  subtitle="IVA por defecto y datos fiscales del negocio."
                >
                  <FiscalCard initial={settings} />
                </SettingsSection>
              )}

              {/* ── Contabilidad ── */}
              {tab === 'contabilidad' && (
                <SettingsSection
                  id="contabilidad"
                  icon={CalculatorIcon}
                  title="Contabilidad"
                  subtitle="Actívala, enlaza a tu contador y controla el cierre de periodos."
                >
                  <AccountingSectionCard initial={settings} />
                  {settings?.accountingEnabled && <AccountantLinkCard />}
                  <AccountingBasisCard initial={settings} />
                  <BooksCloseCard initial={settings} />
                </SettingsSection>
              )}

              {/* ── Citas y fidelización (solo negocios de servicios) ── */}
              {isServices && tab === 'citas' && (
                <SettingsSection
                  id="citas"
                  icon={ClockIcon}
                  title="Citas y fidelización"
                  subtitle="Horario de atención y programa de fidelización."
                >
                  <HoursCard initial={settings} />
                  <LoyaltySettings />
                </SettingsSection>
              )}

              {/* ── Fidelización (verticales con loyalty que NO manejan citas,
                     p. ej. Guarda cascos) ── */}
              {showLoyaltyTab && tab === 'fidelizacion' && (
                <SettingsSection
                  id="fidelizacion"
                  icon={SparklesIcon}
                  title="Fidelización"
                  subtitle="Premia a tus clientes frecuentes con descuentos por visitas."
                >
                  <LoyaltySettings />
                </SettingsSection>
              )}
            </div>
          </>
        )}
      </div>
    </RoleGuard>
  );
}
