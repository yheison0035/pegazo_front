// Puente global de notificaciones (toasts) para codigo que NO es un componente
// de React (p. ej. el cliente de API). Permite:
//   1) emitir un toast desde cualquier parte (emitToast) via un evento del
//      navegador que el ToastProvider escucha; y
//   2) suprimir el PROXIMO toast de error (suppressNextErrorToast) durante una
//      ventana corta, para los casos que el cliente de API ya atendio de forma
//      centralizada con un aviso informativo (p. ej. el 402 de facturacion:
//      mostramos "activa tu negocio" + abrimos el chat y NO queremos ademas el
//      toast rojo de "Error" que el catch de la pantalla dispararia encima).

export const TOAST_EVENT = 'pegazo:toast';

export function emitToast(detail = {}) {
  if (typeof window !== 'undefined' && detail?.message) {
    window.dispatchEvent(new CustomEvent(TOAST_EVENT, { detail }));
  }
}

// Ventana corta (ms) durante la cual se ignora el proximo toast de error.
const SUPPRESS_MS = 2000;
let suppressErrorUntil = 0;

export function suppressNextErrorToast() {
  suppressErrorUntil = Date.now() + SUPPRESS_MS;
}

// Devuelve true (y se "consume") si estamos dentro de la ventana de supresion.
export function consumeErrorSuppression() {
  if (Date.now() <= suppressErrorUntil) {
    suppressErrorUntil = 0;
    return true;
  }
  return false;
}
