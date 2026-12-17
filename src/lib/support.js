// Canal simple (evento del navegador) para abrir el chat de SOPORTE INTERNO
// desde cualquier parte: el banner de activacion, el intento de escribir sin
// haber pagado (402 REGISTRATION_PENDING del backend), etc. El SupportWidget
// escucha este evento y, si viene `text`, deja el mensaje prellenado.

export const SUPPORT_OPEN_EVENT = 'pegazo-open-support';

// Mensaje por defecto cuando un negocio auto-registrado intenta activarse o
// hacer su primer registro sin haber pagado: pide los datos para el pago.
export const ACTIVATION_PREFILL =
  'Hola, quiero activar mi negocio para empezar a usar el CRM. ' +
  '¿Me pueden indicar los datos para realizar el pago?';

export function openSupportChat(text) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(SUPPORT_OPEN_EVENT, { detail: text ? { text } : {} })
    );
  }
}
