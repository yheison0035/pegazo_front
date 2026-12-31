'use client';

import { useEffect } from 'react';
import {
  XMarkIcon,
  TagIcon,
  CubeIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import { formatCOP, formatDateTime } from '@/lib/api/utils/utils';
import { canSeeOldPrice } from '@/hooks/inventory.permissions';
import { isVideoUrl } from '@/lib/inventory/media';
import ImageGallery from '@/components/dashboard/viewModal/imageGallery';
import InventorySpecsView from '@/components/dashboard/viewModal/inventorySpecsView';
import { useAuth } from '@/context/authContext';

// Detalle del producto (clic en el "ojo" del inventario). Es un modal propio
// del inventario —no el genérico de otros módulos— para poder cuidar el diseño
// en escritorio (diálogo centrado) y en móvil (hoja desde abajo, a pantalla
// completa) sin afectar al resto del CRM.

const GENERIC_COLORS = ['UNICO', 'ÚNICO', 'N/A', '-', 'DEFAULT'];
const isGenericColor = (c) =>
  !c || GENERIC_COLORS.includes(String(c).trim().toUpperCase());

function stockTone(stock, min) {
  const s = Number(stock ?? 0);
  const m = Number(min ?? 0);
  if (s <= 0) return { text: 'text-red-700', bg: 'bg-red-50', ring: 'ring-red-100', label: 'Agotado' };
  if (m > 0 && s <= m) return { text: 'text-amber-700', bg: 'bg-amber-50', ring: 'ring-amber-100', label: 'Stock bajo' };
  return { text: 'text-emerald-700', bg: 'bg-emerald-50', ring: 'ring-emerald-100', label: 'Disponible' };
}

function Row({ label, children }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-gray-100 py-2.5 last:border-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <span className="text-xs font-medium uppercase tracking-wide text-gray-400">
        {label}
      </span>
      <span className="text-sm font-medium text-gray-800 sm:text-right">
        {children}
      </span>
    </div>
  );
}

function StatTile({ label, value, tone, sub }) {
  return (
    <div
      className={`min-w-0 rounded-xl p-3 ring-1 ${
        tone ? `${tone.bg} ${tone.ring}` : 'bg-gray-50 ring-gray-100'
      }`}
    >
      <p className="truncate text-[11px] font-medium uppercase tracking-wide text-gray-400">
        {label}
      </p>
      <p
        className={`mt-0.5 truncate text-lg font-bold leading-tight ${
          tone ? tone.text : 'text-gray-900'
        }`}
      >
        {value}
      </p>
      {sub && (
        <p
          className={`truncate text-[11px] font-semibold ${
            tone ? tone.text : 'text-gray-400'
          }`}
        >
          {sub}
        </p>
      )}
    </div>
  );
}

export default function ProductDetailModal({ data, onClose }) {
  const { usuario } = useAuth();

  // Cerrar con Escape y bloquear el scroll del fondo mientras está abierto.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  if (!data) return null;

  const hasOnlineStore = !!(
    usuario?.company?.websiteEnabled && usuario?.company?.domain
  );
  const showOldPrice =
    canSeeOldPrice(usuario) && hasOnlineStore && !!data.oldPrice;

  const images = Array.isArray(data.images)
    ? [...data.images].sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
    : [];
  const hero = images[0]?.url;

  const inactive = data.status === 'INACTIVO';
  const tone = stockTone(data.stock, data.minStock);

  const variants = Array.isArray(data.variants) ? data.variants : [];
  const showVariants =
    variants.length > 1 ||
    variants.some((v) => !isGenericColor(v.color) || v.size);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:max-h-[90dvh] sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* ===== Encabezado =====
            En movil el panel es una hoja desde abajo que puede llegar al borde
            superior; se agrega el safe-area (notch / barra de estado) para que
            el titulo nunca quede cortado por arriba. */}
        <div className="relative shrink-0 bg-gradient-to-r from-orange-600 to-[#111827] px-5 pb-4 pt-[max(1rem,env(safe-area-inset-top))] text-white sm:px-6 sm:py-5">
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="absolute right-3 top-[max(0.75rem,env(safe-area-inset-top))] rounded-full p-1.5 text-white/90 transition hover:bg-white/15 hover:text-white"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
          <p className="text-[11px] font-medium uppercase tracking-wider text-white/70">
            Detalle del producto
          </p>
          <h2 className="mt-0.5 line-clamp-2 pr-10 text-xl font-bold leading-tight sm:text-2xl">
            {data.name || 'Producto'}
          </h2>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                inactive
                  ? 'bg-yellow-400/20 text-yellow-100'
                  : 'bg-emerald-400/20 text-emerald-100'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  inactive ? 'bg-yellow-300' : 'bg-emerald-300'
                }`}
              />
              {inactive ? 'Inactivo' : 'Activo'}
            </span>
            {data.barcode && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-xs text-white/90">
                {data.barcode}
              </span>
            )}
            {data.sku && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-white/80">
                SKU {data.sku}
              </span>
            )}
          </div>
        </div>

        {/* ===== Cuerpo ===== */}
        <div className="flex-1 overflow-y-auto pb-[env(safe-area-inset-bottom)]">
          <div className="p-4 sm:p-6">
            {/* Portada + métricas. En móvil la portada es una banda baja (no un
                cuadrado a todo el ancho) para no empujar el precio fuera de
                vista; en escritorio es cuadrada en la columna izquierda. */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-[200px_1fr] md:gap-5">
              <div className="overflow-hidden rounded-2xl border border-gray-200 bg-gradient-to-br from-gray-50 to-gray-100">
                <div className="h-40 w-full sm:h-48 md:h-auto md:aspect-square">
                  {hero ? (
                    isVideoUrl(hero) ? (
                      <video
                        src={hero}
                        muted
                        loop
                        autoPlay
                        playsInline
                        preload="metadata"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={hero}
                        alt={data.name || 'Producto'}
                        className="h-full w-full object-cover"
                      />
                    )
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <CubeIcon className="h-12 w-12 text-gray-300" />
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 self-start sm:gap-3">
                <div className="col-span-2 min-w-0 rounded-xl bg-orange-50 p-3 ring-1 ring-orange-100">
                  <p className="truncate text-[11px] font-medium uppercase tracking-wide text-orange-500/80">
                    Precio de venta
                  </p>
                  <p className="mt-0.5 truncate text-2xl font-extrabold leading-tight text-orange-700">
                    {formatCOP(data.salePrice)}
                  </p>
                  {showOldPrice && (
                    <p className="truncate text-xs text-gray-400 line-through">
                      {formatCOP(data.oldPrice)}
                    </p>
                  )}
                </div>
                <StatTile
                  label="Cantidad total"
                  value={Number(data.stock ?? 0)}
                  sub={tone.label}
                  tone={tone}
                />
                {data.unit && (
                  <StatTile label="Unidad de venta" value={data.unit} />
                )}
                {Number(data.minStock ?? 0) > 0 && (
                  <StatTile
                    label="Alerta de stock bajo"
                    value={Number(data.minStock)}
                  />
                )}
              </div>
            </div>

            {/* Datos del producto */}
            <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-0 md:grid-cols-2">
              <div>
                <h3 className="mb-1 flex items-center gap-1.5 text-sm font-bold text-gray-800">
                  <TagIcon className="h-4 w-4 text-gray-400" />
                  Clasificación
                </h3>
                <Row label="Categoría">{data.category?.name || '—'}</Row>
                <Row label="Marca">{data.brand?.name || '—'}</Row>
                <Row label="Proveedor">{data.provider?.name || '—'}</Row>
                <Row label="Local / Punto de venta">
                  {data.local?.name || '—'}
                </Row>
              </div>
              <div>
                <h3 className="mb-1 mt-5 flex items-center gap-1.5 text-sm font-bold text-gray-800 md:mt-0">
                  <ClockIcon className="h-4 w-4 text-gray-400" />
                  Registro
                </h3>
                <Row label="Código de barras">
                  <span className="font-mono">{data.barcode || '—'}</span>
                </Row>
                {/* El SKU vive a nivel de variante; solo se muestra si el
                    producto trae uno a nivel de producto (si no, no se pinta
                    una fila vacía). Los SKU por variante salen en "Variantes". */}
                {data.sku ? <Row label="SKU">{data.sku}</Row> : null}
                <Row label="Creado">{formatDateTime(data.createdAt)}</Row>
                <Row label="Última actualización">
                  {formatDateTime(data.updatedAt)}
                </Row>
              </div>
            </div>

            {/* Descripción */}
            {data.description && (
              <div className="mt-6">
                <h3 className="mb-1.5 text-sm font-bold text-gray-800">
                  Descripción
                </h3>
                <p className="whitespace-pre-line rounded-xl bg-gray-50 p-4 text-sm leading-relaxed text-gray-600 ring-1 ring-gray-100">
                  {data.description}
                </p>
              </div>
            )}

            {/* Variantes */}
            {showVariants && (
              <div className="mt-6">
                <h3 className="mb-2 text-sm font-bold text-gray-800">
                  Variantes
                </h3>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {variants.map((v, i) => {
                    const vt = stockTone(v.stock);
                    return (
                      <div
                        key={v.id ?? i}
                        className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-gray-800">
                            {isGenericColor(v.color) ? 'Estándar' : v.color}
                            {v.size ? ` · ${v.size}` : ''}
                          </p>
                          {v.sku && (
                            <p className="truncate text-xs text-gray-400">
                              {v.sku}
                            </p>
                          )}
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${vt.bg} ${vt.text}`}
                        >
                          {Number(v.stock ?? 0)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Características / especificaciones (componentes reutilizados) */}
          <InventorySpecsView title="Características" data={data.features} />
          <InventorySpecsView
            title="Especificaciones"
            data={data.specifications}
          />

          {/* Galería */}
          <ImageGallery images={data.images} />
        </div>
      </div>
    </div>
  );
}
