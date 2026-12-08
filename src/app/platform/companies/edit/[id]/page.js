'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import AlertModal from '@/components/dashboard/modals/alertModal';
import DinamicForm from '@/components/dashboard/form/DinamicForm';
import Button from '@/components/ui/Button';
import MoneyInput from '@/components/ui/MoneyInput';
import { useAuth } from '@/context/authContext';
import useCompanies from '@/lib/api/hooks/useCompanies';
import { getFormFieldsCompanies } from '@/lib/api/utils/companies.config';
import {
  dayOfMonthFromDate,
  monthsBetweenISO,
  nextMonthlyPaymentDate,
} from '@/lib/api/utils/utils';
import { MODULE_GROUPS, MODULE_KEYS } from '@/config/modules';
import {
  getStoreComponents,
  updateStoreComponents,
} from '@/lib/api/routes/companies';

// Panel de la plataforma: control MANUAL de módulos + precio por empresa.
function FeatureToggle({ title, desc, on, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`flex items-start justify-between gap-3 rounded-xl border p-3 text-left transition ${
        on
          ? 'border-orange-300 bg-orange-50'
          : 'border-gray-200 hover:bg-gray-50'
      }`}
    >
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-gray-800">
          {title}
        </span>
        <span className="mt-0.5 block text-xs text-gray-500">{desc}</span>
      </span>
      <span
        className={`mt-0.5 flex h-5 w-9 flex-none items-center rounded-full p-0.5 transition ${
          on ? 'bg-orange-500' : 'bg-gray-300'
        }`}
      >
        <span
          className={`h-4 w-4 rounded-full bg-white shadow transition ${
            on ? 'translate-x-4' : ''
          }`}
        />
      </span>
    </button>
  );
}

function ModulesPricePanel({ company, updateCompany, onSaved }) {
  const [enabled, setEnabled] = useState([]);
  const [manual, setManual] = useState(false);
  const [price, setPrice] = useState({
    discountedPrice: '',
    discountUntil: '',
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({});
  // Funciones que activa la plataforma por empresa.
  const [feats, setFeats] = useState({
    bank: false,
    einvoice: false,
  });

  useEffect(() => {
    if (!company) return;
    const em = Array.isArray(company.enabledModules)
      ? company.enabledModules
      : [];
    setEnabled(em);
    setManual(em.length > 0);
    setFeats({
      bank: !!company.bankNotifyEnabled,
      einvoice: !!company.electronicInvoicingEnabled,
    });
    setPrice({
      discountedPrice: company.discountedPrice ?? '',
      discountUntil: company.discountUntil
        ? String(company.discountUntil).slice(0, 10)
        : '',
    });
  }, [company]);

  const toggle = (key) =>
    setEnabled((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );

  const activarManual = () => {
    setManual(true);
    setEnabled(MODULE_KEYS); // todos marcados; luego destildas los que no
  };
  const volverAutomatico = () => {
    setManual(false);
    setEnabled([]);
  };

  const save = async () => {
    setSaving(true);
    setMsg({});
    try {
      await updateCompany(company.id, {
        enabledModules: manual ? enabled : [],
        bankNotifyEnabled: feats.bank,
        electronicInvoicingEnabled: feats.einvoice,
        discountedPrice:
          price.discountedPrice === '' ? null : Number(price.discountedPrice),
        discountUntil: price.discountUntil
          ? new Date(price.discountUntil).toISOString()
          : null,
      });
      setMsg({ type: 'success', text: 'Módulos, funciones y precio guardados.' });
      onSaved?.();
    } catch (e) {
      setMsg({ type: 'error', text: e.message || 'No se pudo guardar.' });
    } finally {
      setSaving(false);
    }
  };

  const num =
    'w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20';

  return (
    <div className="mt-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
      <h3 className="text-lg font-bold text-gray-800">
        Módulos, funciones y descuento (plataforma)
      </h3>
      <p className="mt-1 text-sm text-gray-500">
        Controla qué módulos ve el cliente en su CRM. El precio mensual y el día
        de pago se editan arriba, en el formulario de la empresa.
      </p>

      {/* Descuento (el precio mensual se edita arriba, en el formulario). */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-600">
            Precio con descuento
          </label>
          <MoneyInput
            value={price.discountedPrice}
            onChange={(v) => setPrice((p) => ({ ...p, discountedPrice: v }))}
            className={num}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-600">
            Descuento hasta
          </label>
          <input
            type="date"
            value={price.discountUntil}
            onChange={(e) =>
              setPrice((p) => ({ ...p, discountUntil: e.target.value }))
            }
            className={num}
          />
        </div>
      </div>
      <p className="mt-1 text-xs text-gray-400">
        El descuento es informativo: al vencer, cobras el precio mensual. (El
        cobro es manual por ahora.)
      </p>

      {/* Funciones del negocio (activadas por la plataforma) */}
      <div className="mt-6 border-t border-gray-100 pt-5">
        <p className="font-semibold text-gray-800">Funciones del negocio</p>
        <p className="mb-3 text-xs text-gray-500">
          Enciende estas funciones para esta empresa (sirve para cualquier tipo
          de negocio).
        </p>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <FeatureToggle
            title="Consignaciones (banco)"
            desc="Aviso por voz + notificación de transferencias recibidas."
            on={feats.bank}
            onToggle={() => setFeats((f) => ({ ...f, bank: !f.bank }))}
          />
          <FeatureToggle
            title="Facturación electrónica DIAN"
            desc="Muestra el módulo de factura/nómina electrónica y el asistente de conexión a la DIAN."
            on={feats.einvoice}
            onToggle={() => setFeats((f) => ({ ...f, einvoice: !f.einvoice }))}
          />
        </div>
      </div>

      {/* Control de módulos */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5">
        <div>
          <p className="font-semibold text-gray-800">Módulos habilitados</p>
          <p className="text-xs text-gray-500">
            {manual
              ? 'Control manual: el cliente solo ve los módulos marcados.'
              : 'Automático: ve los módulos según su tipo de negocio y plan.'}
          </p>
        </div>
        {manual ? (
          <Button variant="secondary" onClick={volverAutomatico}>
            Volver a automático
          </Button>
        ) : (
          <Button variant="secondary" onClick={activarManual}>
            Activar control manual
          </Button>
        )}
      </div>

      {manual && (
        <div className="mt-4 space-y-4">
          {Object.entries(MODULE_GROUPS).map(([group, mods]) => (
            <div key={group}>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                {group}
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {mods.map((m) => (
                  <label
                    key={m.key}
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-100 px-3 py-2 text-sm hover:bg-gray-50"
                  >
                    <input
                      type="checkbox"
                      checked={enabled.includes(m.key)}
                      onChange={() => toggle(m.key)}
                      className="h-4 w-4 cursor-pointer accent-orange-500"
                    />
                    <span className="text-gray-700">{m.label}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
          <p className="text-xs text-gray-400">
            Inicio y Configuración siempre están disponibles para el dueño.
          </p>
        </div>
      )}

      <div className="mt-6 flex items-center gap-3">
        <Button variant="primary" onClick={save} loading={saving}>
          Guardar módulos y precio
        </Button>
        {msg.text && (
          <span
            className={`text-sm ${
              msg.type === 'error' ? 'text-red-600' : 'text-emerald-600'
            }`}
          >
            {msg.text}
          </span>
        )}
      </div>
    </div>
  );
}

// Panel de la plataforma: COMPONENTES de la tienda online (niveles). Enciende/
// apaga extras por negocio para cobrar según lo que use (sencilla/media/pro).
function StoreComponentsPanel({ companyId }) {
  const [reviews, setReviews] = useState({
    enabled: false,
    autoApprove: false,
    requirePurchase: false,
    allowGuest: true,
  });
  const [faq, setFaq] = useState({ enabled: false });
  const [categorySeo, setCategorySeo] = useState({ enabled: false });
  const [googleFeed, setGoogleFeed] = useState({ enabled: false });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({});

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await getStoreComponents(companyId);
        const comps = res?.data?.storeComponents || {};
        const r = comps.reviews || {};
        if (alive) {
          setReviews({
            enabled: !!r.enabled,
            autoApprove: !!r.autoApprove,
            requirePurchase: !!r.requirePurchase,
            allowGuest: r.allowGuest !== false,
          });
          setFaq({ enabled: !!comps.faq?.enabled });
          setCategorySeo({ enabled: !!comps.categorySeo?.enabled });
          setGoogleFeed({ enabled: !!comps.googleFeed?.enabled });
        }
      } catch {
        /* sin componentes aún */
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [companyId]);

  const save = async () => {
    setSaving(true);
    setMsg({});
    try {
      await updateStoreComponents(companyId, {
        reviews,
        faq,
        categorySeo,
        googleFeed,
      });
      setMsg({ type: 'success', text: 'Componentes de la tienda guardados.' });
    } catch (e) {
      setMsg({ type: 'error', text: e.message || 'No se pudo guardar.' });
    } finally {
      setSaving(false);
    }
  };

  const set = (k, v) => setReviews((r) => ({ ...r, [k]: v }));

  return (
    <div className="mt-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
      <h3 className="text-lg font-bold text-gray-800">
        Tienda online · Componentes
      </h3>
      <p className="mt-1 text-sm text-gray-500">
        Activa los extras que el cliente contrató. Lo que esté apagado no aparece
        en su tienda (así cobras según el nivel: sencilla, media o pro).
      </p>

      {loading ? (
        <p className="mt-5 text-sm text-gray-400">Cargando…</p>
      ) : (
        <div className="mt-5 space-y-3">
          <FeatureToggle
            title="Reseñas con estrellas"
            desc="Opiniones y calificación en las fichas (estrellas en Google)."
            on={reviews.enabled}
            onToggle={() => set('enabled', !reviews.enabled)}
          />

          {reviews.enabled && (
            <div className="ml-1 space-y-3 border-l-2 border-orange-100 pl-4">
              <FeatureToggle
                title="Aprobar automáticamente"
                desc="Las reseñas se publican sin pasar por moderación."
                on={reviews.autoApprove}
                onToggle={() => set('autoApprove', !reviews.autoApprove)}
              />
              <FeatureToggle
                title="Solo compradores"
                desc="Únicamente quien compró el producto puede reseñarlo."
                on={reviews.requirePurchase}
                onToggle={() => set('requirePurchase', !reviews.requirePurchase)}
              />
              <FeatureToggle
                title="Permitir invitados"
                desc="Clientes sin cuenta pueden dejar reseña (más volumen)."
                on={reviews.allowGuest}
                onToggle={() => set('allowGuest', !reviews.allowGuest)}
              />
            </div>
          )}

          <FeatureToggle
            title="Preguntas frecuentes"
            desc="El dueño escribe FAQs por producto (se ven en la ficha y en Google)."
            on={faq.enabled}
            onToggle={() => setFaq({ enabled: !faq.enabled })}
          />

          <FeatureToggle
            title="SEO de categorías"
            desc="Texto SEO por categoría: meta título/descripción + intro y texto extenso en la página."
            on={categorySeo.enabled}
            onToggle={() => setCategorySeo({ enabled: !categorySeo.enabled })}
          />

          <FeatureToggle
            title="Feed de Google Shopping"
            desc="Genera el feed de productos (/google-merchant) para registrar en Google Merchant Center: Shopping y fichas gratuitas."
            on={googleFeed.enabled}
            onToggle={() => setGoogleFeed({ enabled: !googleFeed.enabled })}
          />
        </div>
      )}

      {msg.text && (
        <p
          className={`mt-4 text-sm font-medium ${
            msg.type === 'success' ? 'text-green-600' : 'text-red-600'
          }`}
        >
          {msg.text}
        </p>
      )}

      <div className="mt-5">
        <Button onClick={save} disabled={saving || loading}>
          {saving ? 'Guardando…' : 'Guardar componentes'}
        </Button>
      </div>
    </div>
  );
}

export default function EditCompany() {
  const [formData, setFormData] = useState({});
  const [alert, setAlert] = useState({ type: '', message: '', url: '' });
  const { id } = useParams();
  const auth = useAuth();
  const usuario = auth?.usuario;
  const { getCompanyById, updateCompany, loading } = useCompanies();

  const fetchCompany = useCallback(async () => {
    if (!id) return;
    try {
      const { data } = await getCompanyById(Number(id));
      // Campos derivados para que se vean correctos al abrir:
      //  - día de pago: del día de "Cliente desde" si no viene.
      //  - meses del paquete: calculados desde "Cliente desde" → "Pago hasta".
      const patched = { ...data };
      // Modo de cobro por defecto: mensual (así se muestran "día de pago" y
      // "próxima fecha de pago" aunque la empresa no tenga el modo guardado).
      if (!patched.billingMode) patched.billingMode = 'mensual';
      // El día de pago SIEMPRE sale del día de "Cliente desde" (campo bloqueado
      // y derivado). Se recalcula aunque ya venga un valor guardado, para corregir
      // datos viejos que quedaron desincronizados (p. ej. day distinto al inicio).
      const derivedDay = dayOfMonthFromDate(data.startDate);
      if (derivedDay !== '') {
        patched.paymentDay = derivedDay;
      }
      if (data.billingMode === 'paquete') {
        patched.packageMonths = monthsBetweenISO(data.startDate, data.paidUntil);
      } else {
        patched.nextPaymentDate = nextMonthlyPaymentDate(
          data.startDate,
          data.paidUntil,
        );
      }
      setFormData(patched);
    } catch (err) {
      setAlert({
        type: 'warning',
        message: err.message || 'No tienes permisos',
        url: '/platform/companies',
      });
    }
  }, [getCompanyById, id]);

  useEffect(() => {
    fetchCompany();
  }, [fetchCompany]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Coerción numérica: el valor a pagar y el día de pago deben ir como número.
    const toIntOrNull = (v) => {
      if (v === '' || v === null || v === undefined) return null;
      const n = Number(String(v).replace(/[^\d]/g, ''));
      return Number.isFinite(n) ? n : null;
    };
    const payload = {
      ...formData,
      monthlyPrice: toIntOrNull(formData.monthlyPrice),
      paymentDay: toIntOrNull(formData.paymentDay),
    };
    // El panel "Módulos, funciones y descuento" (ModulesPricePanel) es el ÚNICO
    // dueño de estos campos y tiene su propio botón de guardar. Se quitan del
    // submit de este formulario para no PISAR cambios no guardados del panel
    // (el formulario envía los valores cargados al abrir, no los del panel).
    [
      'enabledModules',
      'bankNotifyEnabled',
      'electronicInvoicingEnabled',
      'isTestCompany',
      'discountedPrice',
      'discountUntil',
    ].forEach((k) => delete payload[k]);
    try {
      await updateCompany(id, payload);
      setAlert({
        type: 'success',
        message: 'Empresa actualizada correctamente.',
        url: '/platform/companies',
      });
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.message || 'Error al crear empresa',
      });
    }
  };

  return (
    <div className="mx-auto mt-6 max-w-full rounded-2xl border border-gray-100 bg-white p-8 shadow-lg">
      <h2 className="mb-2 text-3xl font-bold text-gray-800">Editar Empresa</h2>
      <p className="mb-6 text-sm text-gray-500">
        Modifica la información de la empresa según sea necesario.
      </p>

      <DinamicForm
        formData={formData}
        formFields={getFormFieldsCompanies()}
        setFormData={setFormData}
        handleSubmit={handleSubmit}
        loading={loading}
        mode="edit"
        usuario={usuario}
        module="locals"
        backRoute="/platform/companies"
      />

      {/* Panel de plataforma: módulos + precio */}
      {formData?.id && (
        <ModulesPricePanel
          company={formData}
          updateCompany={updateCompany}
          onSaved={fetchCompany}
        />
      )}

      {/* Componentes de la tienda online: solo si el negocio tiene tienda. */}
      {formData?.id && formData?.websiteEnabled && (
        <StoreComponentsPanel companyId={formData.id} />
      )}

      <AlertModal
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ type: '', message: '', url: '' })}
        url={alert.url}
      />
    </div>
  );
}
