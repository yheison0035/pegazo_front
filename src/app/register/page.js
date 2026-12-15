'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { CheckCircleIcon } from '@heroicons/react/24/solid';
import { useAuth } from '@/context/authContext';
import { validateCoupon } from '@/lib/api/auth/auth';
import { PLANS, AVAILABLE_PLANS } from '@/lib/plans';
import LogoUploader from '@/components/ui/LogoUploader';
import Button from '@/components/ui/Button';
import { BUSINESS_TYPES as BT } from '@/config/businessTypes';
import InstallPrompt from '@/components/pwa/InstallPrompt';

// Etiquetas amables por tipo. La LISTA de opciones se deriva de la config (BT),
// así cualquier vertical nuevo aparece aquí automáticamente, sin editar esto.
const TYPE_LABELS = {
  COMERCIO: 'Tienda / Comercio',
  SUPERMERCADO: 'Supermercado / Minimercado',
  DROGUERIA: 'Droguería / Farmacia',
  ROPA: 'Tienda de ropa',
  CALZADO: 'Tienda de calzado / Zapatería',
  FRUVER: 'Fruver (frutas y verduras)',
  CARNICERIA: 'Carnicería',
  FLORISTERIA: 'Floristería',
  CAFETERIA: 'Cafetería',
  PANADERIA: 'Panadería',
  FERIA: 'Feria / Puesto',
  RESTAURANTE: 'Restaurante',
  ASADERO: 'Asadero / Pollería',
  PIZZERIA: 'Pizzería',
  BAR: 'Bar',
  COMIDA_RAPIDA: 'Comidas rápidas',
  SERVICIOS: 'Servicios (barbería, spa, salón)',
  ODONTOLOGIA: 'Consultorio odontológico / Salud',
  TELEVENTAS: 'Televentas / Call center',
  ECOMMERCE: 'Tienda online',
  DISTRIBUCION: 'Distribución / Mayorista',
  DISTRIBUIDORA: 'Distribuidora',
  LAVADO_VEHICULOS: 'Lavado de vehículos',
  CANCHAS_SINTETICAS: 'Canchas sintéticas',
  GUARDA_CASCOS: 'Guarda cascos',
  PESCADERIA: 'Pescadería',
  LICORERA: 'Licorera',
  PAPELERIA: 'Papelería',
  PETSHOP: 'Petshop / Mascotas',
  FERRETERIA: 'Ferretería',
  TECNOLOGIA: 'Tecnología / Celulares y accesorios',
  ACCESORIOS: 'Accesorios y coleccionables',
  INMOBILIARIA: 'Inmobiliaria',
  GIMNASIO: 'Gimnasio',
  TALLER_MECANICO: 'Taller mecánico',
  VETERINARIA: 'Veterinaria',
  LAVANDERIA: 'Lavandería',
  FINANCIERA: 'Financiera / Créditos y préstamos',
};
const prettifyType = (k) =>
  k.charAt(0) + k.slice(1).toLowerCase().replace(/_/g, ' ');
const BUSINESS_TYPES = Object.keys(BT).map((id) => ({
  id,
  name: TYPE_LABELS[id] || prettifyType(id),
}));

// Solo se ofrece el plan disponible (Órbita). Si llega ?plan=otro, se ignora.
const PLAN_IDS = AVAILABLE_PLANS.map((p) => p.id);
const DEFAULT_PLAN = AVAILABLE_PLANS[0]?.id || '';

// Todo lo que incluye el plan Órbita, agrupado por área. Ítems CORTOS (para que
// se escanee rápido, sin textos largos) que cubren todo lo que hace el CRM.
const ORBITA_INCLUYE = [
  {
    emoji: '💳',
    title: 'Ventas y caja',
    items: [
      'Punto de venta y factura',
      'Efectivo, transferencia, datáfono y fiado',
      'Cierre de caja (arqueo)',
      'Cotizaciones y devoluciones',
      'Impuestos / IVA (Colombia)',
    ],
  },
  {
    emoji: '📦',
    title: 'Inventario',
    items: [
      'En tiempo real',
      'Variantes y código de barras',
      'Alertas de agotados',
      'Venta por peso o unidad',
    ],
  },
  {
    emoji: '💰',
    title: 'Crédito y cartera',
    items: [
      'Fiado por cuotas',
      'Quién te debe, cuánto y desde cuándo',
      'Recordatorios automáticos',
      'Clientes (CRM) y fidelización',
    ],
  },
  {
    emoji: '🛒',
    title: 'Citas y tienda online',
    items: [
      'Agenda y reservas online',
      'Comisiones por empleado',
      'Catálogo web',
      'Tienda online (cobros Wompi)',
    ],
  },
  {
    emoji: '📈',
    title: 'Reportes y contabilidad',
    items: [
      'Estadísticas y utilidad',
      'Gastos y cuentas por pagar',
      'Libros y plan de cuentas',
      'Calendario tributario',
    ],
  },
  {
    emoji: '🏪',
    title: 'Administra varios negocios',
    items: [
      'Varios locales al tiempo',
      'Usuarios ilimitados',
      'Roles y permisos',
      'App en el celular',
    ],
  },
];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatCOP(n) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(n || 0);
}

// Validación de un campo puntual. Devuelve el mensaje de error o ''.
function validateField(name, value, form) {
  const v = (value ?? '').toString().trim();
  switch (name) {
    case 'companyName':
      if (!v) return 'El nombre del negocio es obligatorio.';
      if (v.length < 2) return 'Debe tener al menos 2 caracteres.';
      if (v.length > 60) return 'Máximo 60 caracteres.';
      return '';
    case 'ownerName':
      if (!v) return 'Tu nombre es obligatorio.';
      if (v.length < 2) return 'Debe tener al menos 2 caracteres.';
      return '';
    case 'email':
      if (!v) return 'El correo es obligatorio.';
      if (!EMAIL_RE.test(v)) return 'Ingresa un correo válido.';
      return '';
    case 'password':
      if (!v) return 'La contraseña es obligatoria.';
      if (v.length < 6) return 'Mínimo 6 caracteres.';
      if (!/[a-zA-Z]/.test(v) || !/\d/.test(v))
        return 'Usa letras y números para mayor seguridad.';
      return '';
    case 'phone':
      if (!v) return ''; // opcional
      if (!/^\d{7,15}$/.test(v.replace(/\D/g, '')))
        return 'Ingresa un número válido (solo dígitos).';
      return '';
    default:
      return '';
  }
}

export default function Register() {
  const router = useRouter();
  const { registerBusiness } = useAuth();

  const [form, setForm] = useState({
    companyName: '',
    type: 'COMERCIO',
    ownerName: '',
    email: '',
    password: '',
    phone: '',
  });
  const [logo, setLogo] = useState('');
  const [plan, setPlan] = useState(DEFAULT_PLAN);
  const [coupon, setCoupon] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponMsg, setCouponMsg] = useState(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const p = (params.get('plan') || '').toUpperCase();
    if (PLAN_IDS.includes(p)) setPlan(p);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const selectPlan = (id) => {
    setPlan(id);
    setAppliedCoupon(null);
    setCouponMsg(null);
    setErrors((prev) => ({ ...prev, plan: '' }));
  };

  const applyCoupon = async () => {
    setCouponMsg(null);
    if (!plan) {
      setCouponMsg({ type: 'error', text: 'Primero elige un plan.' });
      return;
    }
    if (!coupon.trim()) return;
    setCheckingCoupon(true);
    try {
      const res = await validateCoupon(coupon.trim(), plan);
      setAppliedCoupon(res.data);
      setCouponMsg({ type: 'success', text: '¡Cupón aplicado!' });
    } catch (err) {
      setAppliedCoupon(null);
      setCouponMsg({ type: 'error', text: err.message || 'Cupón no válido.' });
    } finally {
      setCheckingCoupon(false);
    }
  };

  const selected = PLANS.find((p) => p.id === plan);
  const base = selected?.priceMonthly ?? 0;
  let finalPrice = base;
  if (appliedCoupon && base > 0) {
    finalPrice =
      appliedCoupon.discountType === 'PERCENT'
        ? Math.max(0, Math.round(base * (1 - appliedCoupon.discountValue / 100)))
        : Math.max(0, base - appliedCoupon.discountValue);
  }

  const validateAll = () => {
    const next = {};
    ['companyName', 'ownerName', 'email', 'password', 'phone'].forEach((n) => {
      const msg = validateField(n, form[n], form);
      if (msg) next[n] = msg;
    });
    if (!plan) next.plan = 'Debes seleccionar un plan.';
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const next = validateAll();
    if (Object.keys(next).length > 0) {
      setErrors(next);
      if (next.plan) setError('Debes seleccionar un plan para continuar.');
      return;
    }

    setLoading(true);
    try {
      await registerBusiness({
        companyName: form.companyName.trim(),
        type: form.type,
        ownerName: form.ownerName.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        phone: form.phone.trim() || undefined,
        logo: logo || undefined,
        plan,
        couponCode: appliedCoupon?.code || undefined,
      });
      router.push('/dashboard');
    } catch (err) {
      setError(err.message || 'No se pudo crear la cuenta.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-100 py-10 px-4">
      <InstallPrompt />
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 rounded-2xl bg-gradient-to-br from-neutral-900 via-neutral-950 to-black p-6 text-center text-white shadow-lg">
          <img
            src="/images/logo_pegazo.png"
            alt="Pegazo"
            className="mx-auto w-48 max-w-full"
          />
          <h1 className="mt-2 text-2xl font-bold">Crea tu cuenta y empieza hoy</h1>
          <p className="mt-1 text-sm text-neutral-300">
            Registra tu negocio en minutos. Todo tu negocio, en un solo lugar.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-8 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8"
        >
          {/* 1. Plan */}
          <section>
            <h2 className="text-lg font-bold text-neutral-900">
              1. Tu plan
            </h2>
            <p className="mb-4 text-sm text-neutral-500">
              Plan Órbita: acceso completo a toda la plataforma, con usuarios,
              sedes y productos ilimitados.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {AVAILABLE_PLANS.map((p) => {
                const active = plan === p.id;
                return (
                  <button
                    type="button"
                    key={p.id}
                    onClick={() => selectPlan(p.id)}
                    className={`relative flex flex-col rounded-xl border p-4 text-left transition ${
                      active
                        ? 'border-orange-500 bg-orange-50 ring-2 ring-orange-500'
                        : 'border-neutral-200 hover:border-orange-300'
                    }`}
                  >
                    {active && (
                      <CheckCircleIcon className="absolute right-3 top-3 h-5 w-5 text-orange-600" />
                    )}
                    <span className="text-sm font-bold text-neutral-900">
                      {p.emoji} {p.name}
                    </span>
                    <span className="text-xs text-neutral-500">{p.tagline}</span>
                    <span className="mt-2 text-lg font-extrabold text-neutral-900">
                      {p.priceLabel}
                      <span className="text-xs font-normal text-neutral-500">
                        {p.priceSuffix}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            {errors.plan && (
              <p className="mt-2 text-sm font-medium text-red-600">
                {errors.plan}
              </p>
            )}

            {/* Todo lo que incluye el plan Órbita */}
            <div className="mt-5 overflow-hidden rounded-2xl border border-orange-200 bg-gradient-to-br from-orange-50 to-amber-50">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-orange-200/70 px-5 py-4">
                <div>
                  <p className="text-sm font-bold text-orange-700">
                    🪐 Todo lo que incluye tu plan Órbita
                  </p>
                  <p className="text-xs text-neutral-500">
                    Usuarios, sedes y productos ilimitados · sin permanencia
                  </p>
                </div>
                <p className="text-2xl font-extrabold leading-none text-neutral-900">
                  $150.000
                  <span className="text-sm font-medium text-neutral-500">
                    {' '}
                    /mes
                  </span>
                </p>
              </div>

              {/* Exclusivo: aviso de transferencias en tiempo real */}
              <div className="mx-5 mt-4 flex items-center gap-3 rounded-xl border border-orange-200 bg-white px-4 py-3">
                <span className="text-xl">🔔</span>
                <div>
                  <p className="text-sm font-bold text-neutral-900">
                    Notificaciones en tiempo real de transferencias bancarias
                  </p>
                  <p className="text-xs text-neutral-500">
                    Te avisamos al instante cuando te transfieren o consignan.
                  </p>
                </div>
              </div>

              <div className="grid gap-x-6 gap-y-5 p-5 sm:grid-cols-2">
                {ORBITA_INCLUYE.map((g) => (
                  <div key={g.title}>
                    <p className="mb-2 text-sm font-bold text-neutral-800">
                      {g.emoji} {g.title}
                    </p>
                    <ul className="space-y-1.5">
                      {g.items.map((it) => (
                        <li
                          key={it}
                          className="flex items-start gap-2 text-sm text-neutral-600"
                        >
                          <CheckCircleIcon className="mt-0.5 h-4 w-4 flex-none text-orange-500" />
                          <span>{it}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <p className="border-t border-orange-200/70 px-5 py-3 text-xs text-neutral-500">
                Facturación y nómina electrónica DIAN muy pronto, sin costo por
                documento.
              </p>
            </div>
          </section>

          {/* 2. Datos del negocio */}
          <section className="grid gap-4 sm:grid-cols-2">
            <h2 className="col-span-full text-lg font-bold text-neutral-900">
              2. Datos de tu negocio
            </h2>

            <Field
              label="Nombre del negocio *"
              name="companyName"
              value={form.companyName}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.companyName}
            />

            <div className="flex flex-col">
              <label className="mb-1 text-xs font-semibold text-neutral-600">
                Tipo de negocio
              </label>
              <select
                name="type"
                value={form.type}
                onChange={handleChange}
                className="rounded-lg border border-neutral-300 px-4 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                {BUSINESS_TYPES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <Field
              label="Tu nombre (administrador) *"
              name="ownerName"
              value={form.ownerName}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.ownerName}
            />
            <Field
              label="Celular"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.phone}
            />

            <div className="col-span-full">
              <LogoUploader
                label="Logo del negocio (opcional)"
                value={logo}
                onChange={setLogo}
              />
            </div>
          </section>

          {/* 3. Acceso */}
          <section className="grid gap-4 sm:grid-cols-2">
            <h2 className="col-span-full text-lg font-bold text-neutral-900">
              3. Tus datos de acceso
            </h2>
            <Field
              label="Correo electrónico *"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.email}
            />
            <Field
              label="Contraseña *"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.password}
            />
          </section>

          {/* 4. Cupón */}
          <section>
            <h2 className="text-lg font-bold text-neutral-900">
              4. ¿Tienes un cupón?
            </h2>
            <p className="mb-3 text-sm text-neutral-500">
              Ingresa tu código de descuento (opcional).
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={coupon}
                onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                placeholder="CÓDIGO"
                className="w-full rounded-lg border border-neutral-300 px-4 py-2 text-sm uppercase focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <Button
                type="button"
                variant="outline"
                onClick={applyCoupon}
                loading={checkingCoupon}
              >
                Aplicar
              </Button>
            </div>
            {couponMsg && (
              <p
                className={`mt-2 text-sm font-medium ${
                  couponMsg.type === 'success'
                    ? 'text-emerald-600'
                    : 'text-red-600'
                }`}
              >
                {couponMsg.text}
              </p>
            )}
          </section>

          {/* Resumen */}
          {selected && (
            <div className="rounded-xl bg-neutral-50 p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-neutral-600">Plan {selected.name}</span>
                <span className="font-semibold text-neutral-900">
                  {base > 0 ? formatCOP(base) + '/mes' : 'Incluido'}
                </span>
              </div>
              {appliedCoupon && base > 0 && (
                <>
                  <div className="mt-1 flex items-center justify-between text-sm text-emerald-600">
                    <span>Cupón {appliedCoupon.code}</span>
                    <span>
                      -
                      {appliedCoupon.discountType === 'PERCENT'
                        ? `${appliedCoupon.discountValue}%`
                        : formatCOP(appliedCoupon.discountValue)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-neutral-200 pt-2 text-base font-bold text-neutral-900">
                    <span>Total</span>
                    <span>{formatCOP(finalPrice)}/mes</span>
                  </div>
                </>
              )}
            </div>
          )}

          {error && (
            <p className="rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600">
              {error}
            </p>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={loading}
          >
            Crear cuenta y empezar
          </Button>

          <p className="text-center text-sm text-neutral-500">
            ¿Ya tienes cuenta?{' '}
            <Link
              href="/login"
              className="font-semibold text-orange-600 hover:underline"
            >
              Inicia sesión
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

function Field({ label, error, ...props }) {
  return (
    <div className="flex flex-col">
      <label className="mb-1 text-xs font-semibold text-neutral-600">
        {label}
      </label>
      <input
        {...props}
        className={`rounded-lg border px-4 py-2 text-sm focus:outline-none focus:ring-2 ${
          error
            ? 'border-red-400 focus:border-red-500 focus:ring-red-500'
            : 'border-neutral-300 focus:border-orange-500 focus:ring-orange-500'
        }`}
      />
      {error && <p className="mt-1 text-sm font-medium text-red-600">{error}</p>}
    </div>
  );
}
