// Teléfono de contacto/cotización de la plataforma: el MISMO número del
// superplatform (el bot de WhatsApp). Endpoint PÚBLICO, sin auth. Se usa en el
// login y en la página de mejora de plan para que TODOS los botones de
// "cotizar por WhatsApp" apunten al mismo lugar que la landing (que lee este
// mismo valor). El superplatform lo edita en /platform/landing.
export const CONTACT_PHONE_FALLBACK = '573133274389';
export const QUOTE_TEXT = 'Hola, quiero cotizar Pegazo para mi negocio.';
// Texto para los CTA de ALTA por WhatsApp (landing, login, blog): el bot crea la
// cuenta en el chat. Distinto de QUOTE_TEXT (cotizar/renovar de clientes).
export const REGISTER_WA_TEXT =
  'Hola, quiero registrarme en Pegazo para mi negocio.';

// Lee el número público de la plataforma. Fetch plano (sin apiFetch) porque es
// un endpoint abierto y no debe arrastrar auth ni redirecciones por 401.
export async function getContactPhone() {
  const base = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');
  if (!base) return CONTACT_PHONE_FALLBACK;
  try {
    const res = await fetch(`${base}/platform-settings/public`, {
      cache: 'no-store',
    });
    if (!res.ok) return CONTACT_PHONE_FALLBACK;
    const data = await res.json();
    const digits = String(data?.landingPhone || '').replace(/\D/g, '');
    return digits || CONTACT_PHONE_FALLBACK;
  } catch {
    return CONTACT_PHONE_FALLBACK;
  }
}

// Variante CACHEADA (ISR ~5 min) para páginas server estáticas (landing, blog):
// mantiene la página rápida y refleja el cambio de número casi al instante, sin
// volverla dinámica (no-store). No usar en componentes de cliente.
export async function getContactPhoneCached() {
  const base = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');
  if (!base) return CONTACT_PHONE_FALLBACK;
  try {
    const res = await fetch(`${base}/platform-settings/public`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return CONTACT_PHONE_FALLBACK;
    const data = await res.json();
    const digits = String(data?.landingPhone || '').replace(/\D/g, '');
    return digits || CONTACT_PHONE_FALLBACK;
  } catch {
    return CONTACT_PHONE_FALLBACK;
  }
}

// Arma el enlace de WhatsApp (wa.me) hacia ese número con el texto de cotización.
export function contactWhatsappUrl(phone, text = QUOTE_TEXT) {
  const digits = String(phone || CONTACT_PHONE_FALLBACK).replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
