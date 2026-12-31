import apiFetch from '../../auth/client';

// Configuración self-service de la empresa (dueño/admin). Acepta { localId }
// para leer la configuración por sede (horario, apariencia).
export async function getCompanySettings(params = {}) {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== '' && v != null),
  ).toString();
  return apiFetch(`/company/settings${qs ? `?${qs}` : ''}`);
}

// Facturación del dueño: estado de la suscripción + historial de pagos.
export async function getOwnSubscription() {
  return apiFetch('/company/subscription');
}

// Diseño de la página pública de citas (/booking/:slug).
export async function getBookingPageConfig() {
  return apiFetch('/company/booking-config');
}

export async function updateBookingPageConfig(dto) {
  return apiFetch('/company/booking-config', {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
}

// Diseño de la etiqueta de producto (código de barras), por empresa.
export async function getLabelConfig() {
  return apiFetch('/company/label-config');
}

export async function updateLabelConfig(dto) {
  return apiFetch('/company/label-config', {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
}

// Actualiza la configuración de fidelización (tarjeta de sellos).
export async function updateLoyalty(dto) {
  return apiFetch('/company/loyalty', {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
}

// Datos básicos de la empresa (nombre, logo, contacto).
export async function updateCompanyProfile(dto) {
  return apiFetch('/company/profile', {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
}

// Horario de atención.
export async function updateCompanyHours(dto) {
  return apiFetch('/company/hours', {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
}

// Recalcula la fidelización de todos los clientes a partir del historial de
// ventas (backfill). Re-ejecutable.
export async function syncLoyaltyFromSales() {
  return apiFetch('/company/loyalty/sync', { method: 'POST' });
}

// Config fiscal mínima para el POS (accesible a cualquier vendedor).
export async function getFiscalConfig() {
  return apiFetch('/company/fiscal-config');
}

// Configuración fiscal (IVA / datos para facturar).
export async function updateFiscal(dto) {
  return apiFetch('/company/fiscal', {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
}

// Overrides de vocabulario propios de la empresa (terminología).
export async function updateTerminology(dto) {
  return apiFetch('/company/terminology', {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
}

// Política de caja: exigir abrir el día (caja) para poder vender.
// Recordatorios de crédito (fiado) por correo al cliente: interruptor global
// de la empresa + días de antelación del aviso.
export async function updateCreditReminders(dto) {
  return apiFetch('/company/credit-reminders', {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
}

// Notificaciones (recordatorios/confirmaciones) POR LOCAL. Recordatorios: para
// todos los negocios. Confirmaciones: solo citas.
export async function getNotifySettings(localId) {
  const qs = localId != null ? `?localId=${encodeURIComponent(localId)}` : '';
  return apiFetch(`/company/notifications${qs}`);
}

export async function updateNotifySettings(localId, config) {
  return apiFetch('/company/notifications', {
    method: 'PATCH',
    body: JSON.stringify({ localId, config }),
  });
}

export async function updateCashPolicy(requireCashOpen) {
  return apiFetch('/company/cash-policy', {
    method: 'PATCH',
    body: JSON.stringify({ requireCashOpen }),
  });
}

// Base contable de los reportes: 'CASH' (caja) o 'ACCRUAL' (causación).
export async function updateAccountingBasis(basis) {
  return apiFetch('/company/accounting-basis', {
    method: 'PATCH',
    body: JSON.stringify({ basis }),
  });
}

// Cierre de periodo: fecha 'YYYY-MM-DD' (o null para reabrir todo).
export async function updateBooksClose(date) {
  return apiFetch('/company/books-close', {
    method: 'PATCH',
    body: JSON.stringify({ date: date || null }),
  });
}

// Interruptor de la sección Contabilidad (activos, etc.).
export async function updateAccountingEnabled(enabled) {
  return apiFetch('/company/accounting-enabled', {
    method: 'PATCH',
    body: JSON.stringify({ enabled }),
  });
}

// Tema de diseño del panel/CRM (orange | blue | emerald).
export async function updateCompanyMail(dto) {
  return apiFetch('/company/mail', {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
}

export async function testCompanyMail(to) {
  return apiFetch('/company/mail/test', {
    method: 'POST',
    body: JSON.stringify({ to }),
  });
}

// Apariencia por local: si se pasa localId, se guarda en esa sede; si no, en el
// valor por defecto de la empresa (solo el dueño, desde "General").
export async function updateCrmTheme(theme, localId) {
  return apiFetch('/company/theme', {
    method: 'PATCH',
    body: JSON.stringify({ theme, ...(localId ? { localId: Number(localId) } : {}) }),
  });
}

export async function updateCrmFont(font, localId) {
  return apiFetch('/company/font', {
    method: 'PATCH',
    body: JSON.stringify({ font, ...(localId ? { localId: Number(localId) } : {}) }),
  });
}

// WhatsApp Business de la empresa para confirmar pedidos de la tienda online.
export async function getWhatsappOrderConfig() {
  return apiFetch('/company/whatsapp-orders');
}
export async function updateWhatsappOrderConfig(dto) {
  return apiFetch('/company/whatsapp-orders', {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
}

// Pasarela de pagos propia de la tienda (Wompi por empresa).
export async function getWompiConfig() {
  return apiFetch('/company/wompi');
}

export async function updateWompiConfig(dto) {
  return apiFetch('/company/wompi', {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
}

// Métodos de pago aceptados en la tienda online (COD / ONLINE / ADDI).
export async function getStorePayments() {
  return apiFetch('/company/store-payments');
}

// `onlinePaymentDiscountPercent` es opcional: si se omite, el backend conserva
// el valor actual (no lo pisa). Así los toggles de métodos no borran el %.
export async function updateStorePayments(
  storePaymentMethods,
  onlinePaymentDiscountPercent,
) {
  const body = { storePaymentMethods };
  if (onlinePaymentDiscountPercent !== undefined) {
    body.onlinePaymentDiscountPercent = onlinePaymentDiscountPercent;
  }
  return apiFetch('/company/store-payments', {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

// Envíos de la tienda online (métodos on/off + tarifa fija + gratis desde X).
export async function getStoreShipping() {
  return apiFetch('/company/store-shipping');
}

export async function updateStoreShipping(storeShipping) {
  return apiFetch('/company/store-shipping', {
    method: 'PATCH',
    body: JSON.stringify({ storeShipping }),
  });
}

// Token para editar la tienda inline (botón "Editar mi tienda" del CRM).
export async function getStoreEditLink() {
  return apiFetch('/website/edit-token');
}
