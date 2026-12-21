'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  PlusIcon,
  TrashIcon,
  ArrowUpTrayIcon,
  GlobeAltIcon,
  PencilSquareIcon,
  CheckIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import RoleGuard from '@/auth/roleGuard';
import { useAuth } from '@/context/authContext';
import ReviewsManager from '@/components/dashboard/website/reviewsManager';
import FaqManager from '@/components/dashboard/website/faqManager';
import CategorySeoManager from '@/components/dashboard/website/categorySeoManager';
import AlertModal from '@/components/dashboard/modals/alertModal';
import ConfirmModal from '@/components/ui/ConfirmModal';
import Button from '@/components/ui/Button';
import WompiPaymentSettings from '@/components/dashboard/website/WompiPaymentSettings';
import WhatsappOrderSettings from '@/components/dashboard/website/WhatsappOrderSettings';
import OnlineStockModeSettings from '@/components/dashboard/website/OnlineStockModeSettings';
import StoreThemesGallery from '@/components/dashboard/website/StoreThemesGallery';
import StorePaymentMethods from '@/components/dashboard/website/StorePaymentMethods';
import StoreShippingSettings from '@/components/dashboard/website/StoreShippingSettings';
import {
  getWebsiteConfig,
  updateWebsiteConfig,
  uploadWebsiteImage,
  createWebsiteBanner,
  updateWebsiteBanner,
  deleteWebsiteBanner,
} from '@/lib/api/routes/website';
import {
  WEBSITE_THEMES,
  WEBSITE_FONTS,
  themeColors,
} from '@/config/websiteThemes';
import { getStoreEditLink } from '@/lib/api/routes/company';

const EMPTY_BANNER = {
  image: '',
  title: '',
  subtitle: '',
  buttonText: '',
  buttonUrl: '',
  order: 0,
  active: true,
  type: 'HOME',
};

function Section({ title, description, children }) {
  return (
    <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-gray-800">{title}</h2>
      {description && (
        <p className="mt-1 mb-4 text-sm text-gray-500">{description}</p>
      )}
      <div className={description ? '' : 'mt-4'}>{children}</div>
    </section>
  );
}

function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-gray-700">
        {label}
      </span>
      {children}
      {hint && <span className="mt-1 block text-xs text-gray-400">{hint}</span>}
    </label>
  );
}

const inputClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-orange-500';

// Paleta compacta y curada para elegir con un clic (sin escribir el hex).
const COLOR_PRESETS = [
  '#EA580C', '#F59E0B', '#EAB308', '#22C55E', '#10B981', '#06B6D4',
  '#3B82F6', '#6366F1', '#8B5CF6', '#EC4899', '#EF4444', '#111827',
];

function ColorField({ label, value, fallback, onChange }) {
  const current = value || fallback;
  const norm = (c) => (c || '').toLowerCase();
  const [openPalette, setOpenPalette] = useState(false);

  return (
    <Field label={label}>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={current}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 w-12 flex-none cursor-pointer rounded border border-gray-300"
          title="Color personalizado"
        />
        <input
          type="text"
          value={value || ''}
          placeholder={fallback}
          onChange={(e) => onChange(e.target.value)}
          className={inputClass}
        />
        <button
          type="button"
          onClick={() => setOpenPalette((v) => !v)}
          className="whitespace-nowrap rounded-lg border border-gray-300 px-2.5 py-2 text-xs text-gray-600 hover:border-orange-400 hover:text-orange-600"
        >
          Paleta
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="whitespace-nowrap text-xs text-gray-400 hover:text-gray-600"
          >
            Usar tema
          </button>
        )}
      </div>

      {/* Paleta desplegable (colapsada por defecto para no saturar) */}
      {openPalette && (
        <div className="mt-2 flex flex-wrap gap-1.5 rounded-lg border border-gray-200 bg-gray-50 p-2">
          {COLOR_PRESETS.map((c) => {
            const selected = norm(value) === norm(c);
            return (
              <button
                key={c}
                type="button"
                title={c}
                onClick={() => {
                  onChange(c);
                  setOpenPalette(false);
                }}
                style={{ backgroundColor: c }}
                className={`h-6 w-6 rounded-full border transition hover:scale-110 ${
                  selected ? 'border-orange-600 ring-2 ring-orange-400' : 'border-gray-300'
                }`}
              />
            );
          })}
        </div>
      )}
    </Field>
  );
}

const TABS = [
  { id: 'diseno', label: 'Diseño' },
  { id: 'identidad', label: 'Identidad' },
  { id: 'portada', label: 'Portada' },
  { id: 'contacto', label: 'Contacto' },
  { id: 'pagos', label: 'Pagos' },
  { id: 'envios', label: 'Envíos' },
  { id: 'pedidos', label: 'Pedidos' },
];
// Componentes comercializables de la tienda online: aparecen como pestañas solo
// si la plataforma los habilitó para este negocio (storeComponents).
const COMPONENT_TABS = {
  reviews: { id: 'resenas', label: 'Reseñas' },
  faq: { id: 'faq', label: 'Preguntas frecuentes' },
  categorySeo: { id: 'seo-categorias', label: 'SEO de categorías' },
};
// Tabs cuyo contenido vive dentro del <form> con "Guardar cambios".
const FORM_TABS = ['diseno', 'identidad', 'portada', 'contacto'];

function WebsiteTabs({ tab, setTab, tabs }) {
  return (
    <div className="mb-5 flex gap-1 overflow-x-auto rounded-xl border border-gray-200 bg-white p-1 shadow-sm">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => setTab(t.id)}
          className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition ${
            tab === t.id
              ? 'bg-orange-500 text-white'
              : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export default function WebsitePage() {
  const { usuario } = useAuth();
  const searchParams = useSearchParams();
  const [config, setConfig] = useState(null);
  const [form, setForm] = useState({});
  const [banners, setBanners] = useState([]);
  const [newBanner, setNewBanner] = useState(EMPTY_BANNER);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState('');
  const [alert, setAlert] = useState({});
  const [bannerToDelete, setBannerToDelete] = useState(null);
  const [editingBanner, setEditingBanner] = useState(null);
  const [showAllThemes, setShowAllThemes] = useState(false);
  const [tab, setTab] = useState('diseno');

  // Componentes comercializables habilitados por la plataforma para este negocio.
  const storeComponents = usuario?.company?.storeComponents || {};
  const reviewsEnabled = !!storeComponents?.reviews?.enabled;
  const faqEnabled = !!storeComponents?.faq?.enabled;
  const categorySeoEnabled = !!storeComponents?.categorySeo?.enabled;
  const googleFeedEnabled = !!storeComponents?.googleFeed?.enabled;

  // Pestañas visibles: las fijas + las de componentes activos.
  const visibleTabs = useMemo(() => {
    const list = [...TABS];
    if (reviewsEnabled) list.push(COMPONENT_TABS.reviews);
    if (faqEnabled) list.push(COMPONENT_TABS.faq);
    if (categorySeoEnabled) list.push(COMPONENT_TABS.categorySeo);
    return list;
  }, [reviewsEnabled, faqEnabled, categorySeoEnabled]);

  // Deep-link desde la notificación de nueva reseña: /dashboard/website?tab=resenas
  useEffect(() => {
    const t = searchParams.get('tab');
    if (t && visibleTabs.some((x) => x.id === t)) setTab(t);
  }, [searchParams, visibleTabs]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getWebsiteConfig();

      setConfig(data);
      setBanners(data.websiteBanners || []);

      const settings = data.websiteSetting || {};

      setForm({
        websiteName: data.websiteName || '',
        favicon: data.favicon || '',
        theme: data.theme || 'clasico',
        fontFamily: data.fontFamily || 'inter',
        primaryColor: data.primaryColor || '',
        secondaryColor: data.secondaryColor || '',
        accentColor: data.accentColor || '',
        ctaColor: data.ctaColor || '',
        heroTitle: data.heroTitle || '',
        heroSubtitle: data.heroSubtitle || '',
        whatsapp: settings.whatsapp || '',
        address: settings.address || '',
        schedule: settings.schedule || '',
        facebook: settings.facebook || '',
        instagram: settings.instagram || '',
        tiktok: settings.tiktok || '',
        youtube: settings.youtube || '',
        metaTitle: settings.metaTitle || '',
        metaDescription: settings.metaDescription || '',
        googleSiteVerification: settings.googleSiteVerification || '',
        footerText: settings.footerText || '',
        ecommerceLocalId: settings.ecommerceLocalId || '',
        checkoutMode: settings.checkoutMode || 'online',
        hideWelcome: !!settings.hideWelcome,
        highlightCategories: !!settings.highlightCategories,
        blogEnabled: !!settings.blogEnabled,
      });
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));

  /**
   * Al elegir un tema se adoptan sus colores. Si no se hiciera, los colores
   * que la empresa ya había escogido seguirían mandando y parecería que el
   * tema no cambia nada. Después puede volver a ajustar cada color.
   */
  const applyTheme = (themeId) => {
    setForm((prev) => ({ ...prev, theme: themeId, ...themeColors(themeId) }));
  };

  const handleUpload = async (file, onDone, key) => {
    if (!file) return;

    setUploading(key);
    try {
      const res = await uploadWebsiteImage(file);
      onDone(res.url);
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'No se pudo subir' });
    } finally {
      setUploading('');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      // Se mandan también los vacíos (cadena vacía) para poder borrar un valor;
      // la sede es numérica, así que si no hay ninguna elegida no se envía.
      const payload = { ...form };

      if (payload.ecommerceLocalId === '') {
        delete payload.ecommerceLocalId;
      } else {
        payload.ecommerceLocalId = Number(payload.ecommerceLocalId);
      }

      await updateWebsiteConfig(payload);

      setAlert({ type: 'success', message: 'Tienda actualizada' });
      load();
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'No se pudo guardar' });
    } finally {
      setSaving(false);
    }
  };

  const handleAddBanner = async () => {
    if (!newBanner.image) {
      setAlert({ type: 'warning', message: 'Sube primero la imagen del banner' });
      return;
    }

    try {
      await createWebsiteBanner({
        ...newBanner,
        order: Number(newBanner.order) || 0,
      });
      setNewBanner(EMPTY_BANNER);
      setAlert({ type: 'success', message: 'Banner agregado' });
      load();
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  };

  const handleToggleBanner = async (banner) => {
    try {
      await updateWebsiteBanner(banner.id, { active: !banner.active });
      load();
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  };

  // Abre el editor de un banner con sus valores actuales.
  const startEditBanner = (banner) => {
    setEditingBanner({
      id: banner.id,
      title: banner.title || '',
      subtitle: banner.subtitle || '',
      buttonText: banner.buttonText || '',
      buttonUrl: banner.buttonUrl || '',
      order: banner.order ?? 0,
    });
  };

  const setEditField = (k) => (e) =>
    setEditingBanner((b) => ({ ...b, [k]: e.target.value }));

  // Guarda todos los campos editables del banner.
  const handleSaveBannerEdit = async () => {
    const b = editingBanner;
    if (!b) return;
    try {
      await updateWebsiteBanner(b.id, {
        title: b.title,
        subtitle: b.subtitle,
        buttonText: b.buttonText,
        buttonUrl: b.buttonUrl,
        order: Number(b.order) || 0,
      });
      setEditingBanner(null);
      setAlert({ type: 'success', message: 'Banner actualizado' });
      load();
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  };

  // Reemplaza la imagen de un banner ya creado: sube la nueva y la guarda.
  const handleReplaceBannerImage = async (banner, file) => {
    if (!file) return;
    setUploading(`banner-${banner.id}`);
    try {
      const res = await uploadWebsiteImage(file);
      await updateWebsiteBanner(banner.id, { image: res.url });
      setAlert({ type: 'success', message: 'Imagen del banner actualizada' });
      load();
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.message || 'No se pudo cambiar la imagen',
      });
    } finally {
      setUploading('');
    }
  };

  const confirmDeleteBanner = async () => {
    const banner = bannerToDelete;
    try {
      await deleteWebsiteBanner(banner.id);
      setBannerToDelete(null);
      setAlert({ type: 'success', message: 'Banner eliminado' });
      load();
    } catch (err) {
      setBannerToDelete(null);
      setAlert({ type: 'error', message: err.message });
    }
  };

  const colors = themeColors(form.theme);

  const selectedLocal = (config?.locals || []).find(
    (local) => String(local.id) === String(form.ecommerceLocalId)
  );

  return (
    <RoleGuard allowedRoles={['SUPER_ADMIN', 'SUPER_PLATFORM_ADMIN']}>
      <div className="w-full pb-10">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-800">
              Tienda online
            </h1>
            <p className="text-sm text-gray-500">
              Diseño y contenido de tu tienda. Los cambios se ven en tu dominio
              al recargar.
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              try {
                const res = await getStoreEditLink();
                const url = res?.storeUrl;
                if (url) window.open(url, '_blank', 'noopener');
                else
                  setAlert({
                    type: 'warning',
                    message:
                      'Configura primero el dominio de tu tienda para poder editarla.',
                  });
              } catch (e) {
                setAlert({
                  type: 'error',
                  message: e?.message || 'No se pudo abrir el editor.',
                });
              }
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
          >
            <PencilSquareIcon className="h-5 w-5" />
            Editar textos en la tienda
          </button>
        </div>

        {loading ? (
          <p className="py-10 text-center text-gray-400">Cargando…</p>
        ) : !config?.websiteEnabled ? (
          <div className="rounded-lg border border-orange-200 bg-orange-50 p-6">
            <div className="flex items-start gap-3">
              <GlobeAltIcon className="mt-0.5 h-6 w-6 shrink-0 text-orange-500" />
              <div>
                <h2 className="font-semibold text-gray-800">
                  Tu tienda online todavía no está habilitada
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  Para publicar tu tienda necesitas un dominio y que la
                  plataforma active el ecommerce en tu cuenta. Escríbenos y lo
                  dejamos listo; después podrás configurar aquí el diseño, los
                  banners y los datos de contacto.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
              Tienda publicada en{' '}
              <a
                href={`https://${config.domain}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline"
              >
                {config.domain}
              </a>
            </div>

            {googleFeedEnabled && config?.domain && (
              <div className="mt-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
                <p className="font-semibold">Feed de Google Shopping activo</p>
                <p className="mt-1 text-blue-800">
                  Registra esta URL una sola vez en Google Merchant Center
                  (feed programado por URL). Google la vuelve a leer solo y
                  mantiene tu catálogo al día:
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <code className="rounded bg-white px-2 py-1 text-xs text-blue-900 ring-1 ring-blue-200">
                    https://{config.domain}/google-merchant
                  </code>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard
                        ?.writeText(`https://${config.domain}/google-merchant`)
                        .then(() =>
                          setAlert({
                            type: 'success',
                            message: 'URL del feed copiada.',
                          }),
                        )
                        .catch(() => {});
                    }}
                    className="rounded-lg border border-blue-300 bg-white px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                  >
                    Copiar
                  </button>
                  <a
                    href={`https://${config.domain}/google-merchant`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-blue-700 underline"
                  >
                    Ver feed
                  </a>
                </div>
              </div>
            )}

            <WebsiteTabs tab={tab} setTab={setTab} tabs={visibleTabs} />

            {FORM_TABS.includes(tab) && (
              <form onSubmit={handleSave} className="space-y-5">
                {tab === 'diseno' && (
                  <>
            {/* ---------- DISEÑO ---------- */}
            <Section
              title="Temas"
              description="Diseños completos para tu tienda. Tienes el Estándar incluido; los demás son premium: previsualízalos y contáctanos para obtenerlos."
            >
              <StoreThemesGallery
                activeId={config?.themePackage || 'default'}
                domain={config?.domain}
              />
            </Section>

            <Section
              title="Colores y tipografía"
              description="Elige una paleta como punto de partida y ajusta lo que quieras. Lo que dejes vacío toma el color de la paleta."
            >
              {/* Paletas: punto de partida que precarga los colores de abajo. */}
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Paletas
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                {(showAllThemes
                  ? WEBSITE_THEMES
                  : WEBSITE_THEMES.slice(0, 3)
                ).map((theme) => {
                  const selected = form.theme === theme.id;

                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => applyTheme(theme.id)}
                      className={`rounded-lg border p-4 text-left transition ${
                        selected
                          ? 'border-orange-500 ring-2 ring-orange-200'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="mb-3 flex gap-1.5">
                        {theme.preview.map((color) => (
                          <span
                            key={color}
                            style={{ backgroundColor: color }}
                            className="h-6 w-6 rounded-full border border-black/10"
                          />
                        ))}
                      </div>
                      <p className="text-sm font-semibold text-gray-800">
                        {theme.name}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-500">
                        {theme.description}
                      </p>
                    </button>
                  );
                })}
              </div>

              {WEBSITE_THEMES.length > 3 && (
                <button
                  type="button"
                  onClick={() => setShowAllThemes((v) => !v)}
                  className="mt-3 text-sm font-medium text-orange-600 hover:underline"
                >
                  {showAllThemes
                    ? 'Ver menos paletas'
                    : `Ver más paletas (${WEBSITE_THEMES.length - 3})`}
                </button>
              )}

              {/* Ajuste fino de colores + tipografía. */}
              <p className="mt-6 mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Ajuste de colores y tipografía
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <ColorField
                  label="Color principal (menú y pie de página)"
                  value={form.primaryColor}
                  fallback={colors.primaryColor}
                  onChange={set('primaryColor')}
                />
                <ColorField
                  label="Color secundario"
                  value={form.secondaryColor}
                  fallback={colors.secondaryColor}
                  onChange={set('secondaryColor')}
                />
                <ColorField
                  label="Color de acento"
                  value={form.accentColor}
                  fallback={colors.accentColor}
                  onChange={set('accentColor')}
                />
                <ColorField
                  label="Color de los botones de compra"
                  value={form.ctaColor}
                  fallback={colors.ctaColor}
                  onChange={set('ctaColor')}
                />

                <Field label="Tipografía">
                  <select
                    value={form.fontFamily}
                    onChange={(e) => set('fontFamily')(e.target.value)}
                    className={inputClass}
                  >
                    {WEBSITE_FONTS.map((font) => (
                      <option key={font.id} value={font.id}>
                        {font.name} — {font.sample}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
            </Section>

                  </>
                )}

                {tab === 'identidad' && (
                  <>
            {/* ---------- IDENTIDAD ---------- */}
            <Section
              title="Identidad"
              description="El logo y los datos de contacto son los de tu empresa. Aquí solo ajustas cómo se ven en la tienda."
            >
              <div className="mb-5 flex items-center gap-3 rounded-lg bg-gray-50 p-3">
                {config.logo ? (
                  // Imagen normal: el logo puede estar en cualquier dominio y
                  // next/image reventaría la pantalla si no está permitido.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={config.logo}
                    alt={config.name || 'Logo'}
                    className="h-12 w-12 rounded border border-gray-200 bg-white object-contain"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded border border-dashed border-gray-300 text-xs text-gray-400">
                    Sin logo
                  </div>
                )}
                <div className="text-sm">
                  <p className="font-medium text-gray-800">{config.name}</p>
                  <p className="text-xs text-gray-500">
                    Logo y datos de la empresa. Se cambian en los datos de tu
                    empresa, no aquí.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Nombre visible en la tienda"
                  hint={`Si lo dejas vacío se usa "${config.name}"`}
                >
                  <input
                    type="text"
                    value={form.websiteName}
                    onChange={(e) => set('websiteName')(e.target.value)}
                    className={inputClass}
                  />
                </Field>

                <Field label="Sede que se publica en la tienda" hint="Su inventario es el que se vende online">
                  <select
                    value={form.ecommerceLocalId}
                    onChange={(e) => set('ecommerceLocalId')(e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Selecciona una sede</option>
                    {(config.locals || []).map((local) => (
                      <option key={local.id} value={local.id}>
                        {local.name}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Favicon" hint="El iconito de la pestaña del navegador">
                  <div className="flex items-center gap-3">
                    {form.favicon && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={form.favicon}
                        alt="Favicon"
                        className="h-8 w-8 rounded border border-gray-200 object-contain"
                      />
                    )}
                    <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50">
                      <ArrowUpTrayIcon className="h-4 w-4" />
                      {uploading === 'favicon' ? 'Subiendo…' : 'Subir imagen'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleUpload(
                            e.target.files?.[0],
                            set('favicon'),
                            'favicon'
                          )
                        }
                      />
                    </label>
                  </div>
                </Field>
              </div>
            </Section>

                  </>
                )}

                {tab === 'portada' && (
                  <>
            {/* ---------- PORTADA ---------- */}
            <Section
              title="Portada"
              description="Si no subes banners se muestra este título y subtítulo."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Título de portada">
                  <input
                    type="text"
                    value={form.heroTitle}
                    onChange={(e) => set('heroTitle')(e.target.value)}
                    className={inputClass}
                  />
                </Field>

                <Field label="Subtítulo de portada">
                  <input
                    type="text"
                    value={form.heroSubtitle}
                    onChange={(e) => set('heroSubtitle')(e.target.value)}
                    className={inputClass}
                  />
                </Field>
              </div>
            </Section>

                  </>
                )}

                {tab === 'contacto' && (
                  <>
            {/* ---------- CONTACTO ---------- */}
            <Section
              title="Contacto y redes"
              description="Si dejas algo vacío, la tienda usa los datos de tu empresa y de la sede."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="WhatsApp"
                  hint={
                    config.phone
                      ? `Si lo dejas vacío se usa ${config.phone}`
                      : 'Sin indicativo. Si lo dejas vacío no se muestra el botón.'
                  }
                >
                  <input
                    type="text"
                    value={form.whatsapp}
                    placeholder={config.phone || ''}
                    onChange={(e) => set('whatsapp')(e.target.value)}
                    className={inputClass}
                  />
                </Field>

                <Field label="Horario de atención">
                  <input
                    type="text"
                    value={form.schedule}
                    placeholder="8:00 AM - 6:00 PM"
                    onChange={(e) => set('schedule')(e.target.value)}
                    className={inputClass}
                  />
                </Field>

                <Field label="Dirección" hint="Si la dejas vacía se usa la de la sede publicada">
                  <input
                    type="text"
                    value={form.address}
                    placeholder={selectedLocal?.address || ''}
                    onChange={(e) => set('address')(e.target.value)}
                    className={inputClass}
                  />
                </Field>

                <Field label="Instagram">
                  <input
                    type="url"
                    value={form.instagram}
                    placeholder="https://instagram.com/tu-tienda"
                    onChange={(e) => set('instagram')(e.target.value)}
                    className={inputClass}
                  />
                </Field>

                <Field label="Facebook">
                  <input
                    type="url"
                    value={form.facebook}
                    placeholder="https://facebook.com/tu-tienda"
                    onChange={(e) => set('facebook')(e.target.value)}
                    className={inputClass}
                  />
                </Field>

                <Field label="TikTok">
                  <input
                    type="url"
                    value={form.tiktok}
                    placeholder="https://tiktok.com/@tu-tienda"
                    onChange={(e) => set('tiktok')(e.target.value)}
                    className={inputClass}
                  />
                </Field>
              </div>
            </Section>

            {/* ---------- GOOGLE / VERIFICACIÓN ---------- */}
            <Section
              title="Google (verificación del sitio)"
              description="Para conectar tu tienda con Google Search Console y Google Merchant Center (Shopping), Google te pide verificar que el sitio es tuyo. Pega aquí el código que te da Google y listo: no necesitas tocar el dominio ni el DNS."
            >
              <div className="grid gap-4">
                <Field label="Código de verificación de Google">
                  <input
                    type="text"
                    value={form.googleSiteVerification}
                    placeholder="Ej: AbCdEf123... (solo el valor de content)"
                    onChange={(e) =>
                      set('googleSiteVerification')(e.target.value.trim())
                    }
                    className={inputClass}
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    En Google elige el método <strong>“Etiqueta HTML”</strong>.
                    Te dará algo como{' '}
                    <code className="rounded bg-gray-100 px-1">
                      &lt;meta name=&quot;google-site-verification&quot;
                      content=&quot;ABC123&quot; /&gt;
                    </code>
                    . Copia <strong>solo el valor de content</strong> (ABC123) y
                    pégalo aquí. Guarda y luego pulsa “Verificar” en Google.
                  </p>
                </Field>
              </div>
            </Section>

            {/* ---------- CATÁLOGO WEB (OPCIONES) ---------- */}
            <Section
              title="Catálogo web (opciones)"
              description="Ajustes del comportamiento y el diseño de tu catálogo. No afectan a otras tiendas."
            >
              <div className="grid gap-4">
                <Field
                  label="¿Cómo cobra el catálogo?"
                  hint="Con 'Pedido por WhatsApp' el botón de pago arma el carrito y abre tu WhatsApp para cerrar la venta por chat (no usa pasarela de pago)."
                >
                  <select
                    value={form.checkoutMode || 'online'}
                    onChange={(e) => set('checkoutMode')(e.target.value)}
                    className={inputClass}
                  >
                    <option value="online">Pago en línea (pasarela)</option>
                    <option value="whatsapp">Pedido por WhatsApp</option>
                  </select>
                  {form.checkoutMode === 'whatsapp' && !form.whatsapp && (
                    <p className="mt-1 text-xs text-amber-600">
                      Escribe arriba el número de WhatsApp: es a donde llegará el
                      pedido con el carrito.
                    </p>
                  )}
                </Field>

                <label className="flex items-start gap-3 rounded-xl border border-gray-200 p-3">
                  <input
                    type="checkbox"
                    checked={!!form.hideWelcome}
                    onChange={(e) => set('hideWelcome')(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span className="text-sm">
                    <span className="font-medium text-gray-800">
                      Ocultar la bienvenida del inicio
                    </span>
                    <span className="block text-xs text-gray-500">
                      Quita el texto/sección de bienvenida del home y muestra
                      directamente el catálogo.
                    </span>
                  </span>
                </label>

                <label className="flex items-start gap-3 rounded-xl border border-gray-200 p-3">
                  <input
                    type="checkbox"
                    checked={!!form.highlightCategories}
                    onChange={(e) =>
                      set('highlightCategories')(e.target.checked)
                    }
                    className="mt-0.5 h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span className="text-sm">
                    <span className="font-medium text-gray-800">
                      Resaltar las categorías
                    </span>
                    <span className="block text-xs text-gray-500">
                      Muestra las categorías como protagonistas del inicio (ideal
                      para catálogos visuales como cuadros o arte).
                    </span>
                  </span>
                </label>

                <label className="flex items-start gap-3 rounded-xl border border-gray-200 p-3">
                  <input
                    type="checkbox"
                    checked={!!form.blogEnabled}
                    onChange={(e) => set('blogEnabled')(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span className="text-sm">
                    <span className="font-medium text-gray-800">
                      Activar el blog
                    </span>
                    <span className="block text-xs text-gray-500">
                      Publica artículos en tu tienda (sección /blog y un bloque
                      en el inicio). Los escribes desde Catálogo → Blog.
                    </span>
                  </span>
                </label>
              </div>
            </Section>

            {/* ---------- PIE DE PÁGINA ---------- */}
            <Section
              title="Pie de página"
              description="Texto legal que aparece al final de tu tienda."
            >
              <div className="grid gap-4">
                <Field label="Texto legal del pie de página">
                  <input
                    type="text"
                    value={form.footerText}
                    onChange={(e) => set('footerText')(e.target.value)}
                    className={inputClass}
                  />
                </Field>
              </div>
            </Section>

                  </>
                )}

                <div className="sticky bottom-0 flex justify-end gap-3 border-t border-gray-200 bg-white/90 py-3 backdrop-blur">
                  <Button variant="primary" type="submit" loading={saving}>
                    {saving ? 'Guardando…' : 'Guardar cambios'}
                  </Button>
                </div>
              </form>
            )}
          </>
        )}

        {/* ---------- PAGOS (métodos de la tienda + Wompi en línea) ---------- */}
        {!loading && config?.websiteEnabled && tab === 'pagos' && (
          <div className="mt-5 space-y-5">
            <StorePaymentMethods />
            <WompiPaymentSettings />
          </div>
        )}

        {/* ---------- ENVÍOS (transportadoras y tarifas) ---------- */}
        {!loading && config?.websiteEnabled && tab === 'envios' && (
          <div className="mt-5">
            <StoreShippingSettings />
          </div>
        )}

        {/* ---------- PEDIDOS (cantidad de la tienda + WhatsApp) ---------- */}
        {!loading && config?.websiteEnabled && tab === 'pedidos' && (
          <div className="mt-5 space-y-5">
            <OnlineStockModeSettings />
            <WhatsappOrderSettings />
          </div>
        )}

        {/* ---------- RESEÑAS (componente comercializable) ---------- */}
        {!loading && config?.websiteEnabled && reviewsEnabled && tab === 'resenas' && (
          <ReviewsManager />
        )}

        {/* ---------- PREGUNTAS FRECUENTES (componente comercializable) ---------- */}
        {!loading && config?.websiteEnabled && faqEnabled && tab === 'faq' && (
          <FaqManager />
        )}

        {/* ---------- SEO DE CATEGORÍAS (componente comercializable) ---------- */}
        {!loading &&
          config?.websiteEnabled &&
          categorySeoEnabled &&
          tab === 'seo-categorias' && <CategorySeoManager />}

        {/* ---------- BANNERS (en el tab Portada; fuera del form) ---------- */}
        {!loading && config?.websiteEnabled && tab === 'portada' && (
          <div className="mt-5">
            <Section
              title="Banners de portada"
              description="Carrusel a todo el ancho en la página principal. Se muestra la imagen COMPLETA (no se recorta); usa imágenes horizontales y deja lo importante hacia el centro."
            >
              <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                <b>Importante:</b> si tu imagen ya trae el texto y el diseño (por
                ejemplo la hiciste con IA con título, precios y botón), deja{' '}
                <b>vacíos</b> el Título, Subtítulo y Botón para que no se dupliquen
                encima. Úsalos solo cuando subas una imagen “limpia” (solo foto).
              </div>

              <div className="space-y-3">
                {banners.length === 0 && (
                  <p className="text-sm text-gray-400">
                    Aún no hay banners. Agrega el primero abajo.
                  </p>
                )}

                {banners.map((banner) => (
                  <div
                    key={banner.id}
                    className="rounded-lg border border-gray-200 p-3"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                      {/* Imagen de Cloudinary, se muestra tal cual */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={banner.image}
                        alt={banner.title || 'Banner'}
                        className="h-16 w-full rounded object-cover sm:w-28"
                      />

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-gray-800">
                          {banner.title || 'Sin título'}
                        </p>
                        <p className="truncate text-xs text-gray-500">
                          {banner.subtitle || '—'}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {/* Cambiar la imagen del banner ya creado */}
                        <label
                          className="flex cursor-pointer items-center gap-1.5 rounded-full border border-gray-300 px-3 py-1 text-xs font-medium text-gray-600 hover:bg-gray-50"
                          title="Cambiar imagen del banner"
                        >
                          <ArrowUpTrayIcon className="h-4 w-4" />
                          {uploading === `banner-${banner.id}`
                            ? 'Subiendo…'
                            : 'Cambiar imagen'}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            disabled={uploading === `banner-${banner.id}`}
                            onChange={(e) =>
                              handleReplaceBannerImage(banner, e.target.files?.[0])
                            }
                          />
                        </label>

                        <button
                          type="button"
                          onClick={() =>
                            editingBanner?.id === banner.id
                              ? setEditingBanner(null)
                              : startEditBanner(banner)
                          }
                          className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                            editingBanner?.id === banner.id
                              ? 'border-orange-300 bg-orange-50 text-orange-600'
                              : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          <PencilSquareIcon className="h-4 w-4" />
                          Editar
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleBanner(banner)}
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            banner.active
                              ? 'bg-green-50 text-green-600'
                              : 'bg-gray-100 text-gray-500'
                          }`}
                        >
                          {banner.active ? 'Visible' : 'Oculto'}
                        </button>

                        <button
                          type="button"
                          onClick={() => setBannerToDelete(banner)}
                          className="ml-auto text-gray-400 hover:text-red-500 sm:ml-0"
                          aria-label="Eliminar banner"
                        >
                          <TrashIcon className="h-5 w-5" />
                        </button>
                      </div>
                    </div>

                    {/* Editor de textos del banner */}
                    {editingBanner?.id === banner.id && (
                      <div className="mt-3 grid gap-3 border-t border-gray-100 pt-3 sm:grid-cols-2">
                        <Field label="Título">
                          <input
                            type="text"
                            value={editingBanner.title}
                            onChange={setEditField('title')}
                            className={inputClass}
                          />
                        </Field>
                        <Field label="Subtítulo">
                          <input
                            type="text"
                            value={editingBanner.subtitle}
                            onChange={setEditField('subtitle')}
                            className={inputClass}
                          />
                        </Field>
                        <Field label="Texto del botón">
                          <input
                            type="text"
                            value={editingBanner.buttonText}
                            onChange={setEditField('buttonText')}
                            className={inputClass}
                          />
                        </Field>
                        <Field
                          label="Enlace banner"
                          hint="A dónde lleva TODO el banner al hacer clic (ej. /ofertas)"
                        >
                          <input
                            type="text"
                            value={editingBanner.buttonUrl}
                            onChange={setEditField('buttonUrl')}
                            placeholder="Ej: /ofertas"
                            className={inputClass}
                          />
                        </Field>
                        <Field label="Orden">
                          <input
                            type="number"
                            value={editingBanner.order}
                            onChange={setEditField('order')}
                            className={inputClass}
                          />
                        </Field>
                        <div className="flex items-end gap-2">
                          <button
                            type="button"
                            onClick={handleSaveBannerEdit}
                            className="flex items-center gap-1.5 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
                          >
                            <CheckIcon className="h-4 w-4" />
                            Guardar
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingBanner(null)}
                            className="flex items-center gap-1.5 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
                          >
                            <XMarkIcon className="h-4 w-4" />
                            Cancelar
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-lg border border-dashed border-gray-300 p-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Imagen del banner" hint="Recomendado 1920×600 px (horizontal, formato ancho ~3:1)">
                    <div className="flex items-center gap-3">
                      {newBanner.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={newBanner.image}
                          alt="Nuevo banner"
                          className="h-12 w-20 rounded object-cover"
                        />
                      )}
                      <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50">
                        <ArrowUpTrayIcon className="h-4 w-4" />
                        {uploading === 'banner' ? 'Subiendo…' : 'Subir imagen'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleUpload(
                              e.target.files?.[0],
                              (url) =>
                                setNewBanner((prev) => ({ ...prev, image: url })),
                              'banner'
                            )
                          }
                        />
                      </label>
                    </div>
                  </Field>

                  <Field label="Título">
                    <input
                      type="text"
                      value={newBanner.title}
                      onChange={(e) =>
                        setNewBanner((prev) => ({
                          ...prev,
                          title: e.target.value,
                        }))
                      }
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Subtítulo">
                    <input
                      type="text"
                      value={newBanner.subtitle}
                      onChange={(e) =>
                        setNewBanner((prev) => ({
                          ...prev,
                          subtitle: e.target.value,
                        }))
                      }
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Texto del botón">
                    <input
                      type="text"
                      value={newBanner.buttonText}
                      onChange={(e) =>
                        setNewBanner((prev) => ({
                          ...prev,
                          buttonText: e.target.value,
                        }))
                      }
                      className={inputClass}
                    />
                  </Field>

                  <Field
                    label="Enlace banner"
                    hint="A dónde lleva TODO el banner al hacer clic (ej. /ofertas)"
                  >
                    <input
                      type="text"
                      value={newBanner.buttonUrl}
                      onChange={(e) =>
                        setNewBanner((prev) => ({
                          ...prev,
                          buttonUrl: e.target.value,
                        }))
                      }
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Orden">
                    <input
                      type="number"
                      value={newBanner.order}
                      onChange={(e) =>
                        setNewBanner((prev) => ({
                          ...prev,
                          order: e.target.value,
                        }))
                      }
                      className={inputClass}
                    />
                  </Field>
                </div>

                <Button
                  variant="add"
                  icon={PlusIcon}
                  type="button"
                  onClick={handleAddBanner}
                  className="mt-4"
                >
                  Agregar banner
                </Button>
              </div>
            </Section>
          </div>
        )}

        <AlertModal
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert({})}
        />

        <ConfirmModal
          open={!!bannerToDelete}
          title="¿Eliminar banner?"
          message="Se eliminará este banner de la tienda."
          confirmText="Eliminar"
          tone="danger"
          onConfirm={confirmDeleteBanner}
          onCancel={() => setBannerToDelete(null)}
        />
      </div>
    </RoleGuard>
  );
}
