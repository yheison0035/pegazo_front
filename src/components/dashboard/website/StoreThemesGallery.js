'use client';

import {
  STORE_THEME_PACKAGES,
  PEGAZO_SALES_CONTACT,
} from '@/config/storeThemePackages';

/**
 * Galería de paquetes de diseño de la tienda (de pago).
 *
 * La empresa ve su tema actual (activo) y, a medida que montemos más, aparecen
 * con "Previsualizar" (abre la tienda demo) y "Obtener" (nos contacta). La
 * empresa NO activa temas desde aquí: la activación la hace Pegazo.
 */
export default function StoreThemesGallery({ activeId = 'default', domain }) {
  const active = activeId || 'default';

  // URL de vista previa de un tema (tienda demo). Si el tema no trae demoUrl,
  // se previsualiza sobre la propia tienda con ?themePreview=<id> (sin guardar).
  const previewUrl = (pkg) => {
    if (pkg.demoUrl) return pkg.demoUrl;
    if (!domain) return null;
    const base = `https://${domain}`;
    return pkg.id === 'default' ? base : `${base}/?themePreview=${pkg.id}`;
  };

  // Enlace para "Obtener" un tema: WhatsApp de ventas si está configurado, si no
  // un correo. Lleva el nombre del tema y el dominio de la tienda.
  const obtainHref = (pkg) => {
    const msg = `Hola, quiero el tema "${pkg.name}" para mi tienda${
      domain ? ` (${domain})` : ''
    }.`;
    if (PEGAZO_SALES_CONTACT.whatsapp) {
      return `https://wa.me/${PEGAZO_SALES_CONTACT.whatsapp}?text=${encodeURIComponent(
        msg,
      )}`;
    }
    const subject = `Quiero el tema ${pkg.name}`;
    return `mailto:${PEGAZO_SALES_CONTACT.email}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {STORE_THEME_PACKAGES.map((pkg) => {
        const isActive = pkg.id === active;
        const url = previewUrl(pkg);

        return (
          <div
            key={pkg.id}
            className={`flex flex-col rounded-lg border p-4 transition ${
              isActive
                ? 'border-orange-500 ring-2 ring-orange-200'
                : 'border-gray-200'
            }`}
          >
            {/* Muestra de colores + etiqueta */}
            <div className="mb-3 flex items-center justify-between">
              <div className="flex gap-1.5">
                {(pkg.preview || []).map((color) => (
                  <span
                    key={color}
                    style={{ backgroundColor: color }}
                    className="h-6 w-6 rounded-full border border-black/10"
                  />
                ))}
              </div>
              {isActive ? (
                <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-semibold text-orange-700">
                  Activo
                </span>
              ) : pkg.tag ? (
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-600">
                  {pkg.tag}
                </span>
              ) : null}
            </div>

            <p className="text-sm font-semibold text-gray-800">{pkg.name}</p>
            <p className="mt-0.5 text-xs text-gray-500">{pkg.description}</p>

            {pkg.price && (
              <p className="mt-2 text-sm font-semibold text-gray-700">
                {pkg.price}
              </p>
            )}

            {/* Acciones */}
            <div className="mt-4 flex flex-wrap gap-2 pt-1">
              {url && (
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  Previsualizar
                </a>
              )}

              {isActive ? (
                <span className="rounded-md px-3 py-1.5 text-sm font-medium text-gray-400">
                  Tu tema actual
                </span>
              ) : (
                <a
                  href={obtainHref(pkg)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-md bg-orange-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-orange-700"
                >
                  Obtener · Contáctanos
                </a>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
