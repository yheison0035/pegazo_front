import JsBarcode from 'jsbarcode';

// Utilidades de código de barras para las etiquetas de producto.
//
// El código se guarda en Inventory.barcode (único por producto). El POS ya
// busca por ese campo, así que una etiqueta impresa se escanea y aparece el
// producto en la factura. Aquí solo generamos un código interno cuando el
// producto aún no tiene uno, y dibujamos el código como SVG (nítido al imprimir
// en la térmica, sin pixelarse como un PNG).

// Dígito de control EAN-13 para 12 dígitos (posiciones impares x1, pares x3).
function ean13CheckDigit(d12) {
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const n = Number(d12[i]);
    sum += i % 2 === 0 ? n : n * 3;
  }
  return String((10 - (sum % 10)) % 10);
}

// Código interno EAN-13 derivado del id del producto (único como el id). Prefijo
// "20" (rango reservado para uso en tienda), id a 10 dígitos y dígito de control
// → 13 dígitos válidos. Sirve tanto para CODE128 como para EAN-13.
export function generateInternalBarcode(productId) {
  const id = String(Number(productId) || 0).padStart(10, '0').slice(-10);
  const d12 = `20${id}`;
  return d12 + ean13CheckDigit(d12);
}

// Código interno EAN-13 derivado del id de una VARIANTE (color). Prefijo "21"
// (distinto del "20" de producto) para que el código por color NUNCA choque con
// el de un producto: así al escanear sale el color EXACTO y no se confunde con
// otro producto cuyo id coincida con el id de la variante.
export function generateVariantBarcode(variantId) {
  const id = String(Number(variantId) || 0).padStart(10, '0').slice(-10);
  const d12 = `21${id}`;
  return d12 + ean13CheckDigit(d12);
}

// Símbolos soportados por el diseñador (jsbarcode los cubre todos).
export const BARCODE_FORMATS = ['CODE128', 'EAN13', 'CODE39'];

// ¿El valor es válido para el formato elegido? (EAN-13 exige 13 dígitos con
// dígito de control correcto; CODE128/CODE39 aceptan casi cualquier texto).
export function isValidForFormat(value, format) {
  const v = String(value || '').trim();
  if (!v) return false;
  if (format === 'EAN13') {
    if (!/^\d{13}$/.test(v)) return false;
    return ean13CheckDigit(v.slice(0, 12)) === v[12];
  }
  return true;
}

// Dibuja el código en un elemento <svg> (uso en React vía ref). Devuelve true si
// se pudo dibujar; nunca lanza (un código inválido deja el svg vacío y avisamos
// en la UI, no rompe la página).
export function drawBarcode(svgEl, value, opts = {}) {
  if (!svgEl || !value) return false;
  try {
    JsBarcode(svgEl, String(value), {
      format: opts.format || 'CODE128',
      displayValue: opts.displayValue ?? true,
      width: opts.bar ?? 2,
      height: opts.height ?? 50,
      fontSize: opts.fontSize ?? 14,
      textMargin: opts.textMargin ?? 2,
      margin: opts.margin ?? 0,
      background: opts.background ?? '#ffffff',
      lineColor: opts.lineColor ?? '#000000',
    });
    return true;
  } catch {
    // Limpia cualquier render parcial para no dejar basura en el svg.
    while (svgEl.firstChild) svgEl.removeChild(svgEl.firstChild);
    return false;
  }
}

// Igual que drawBarcode pero devuelve el markup SVG (para inyectarlo en la hoja
// de impresión, que vive en un iframe aparte). Cadena vacía si no es válido.
export function barcodeSvgMarkup(value, opts = {}) {
  if (typeof document === 'undefined' || !value) return '';
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const ok = drawBarcode(svg, value, opts);
  if (!ok) return '';
  // Que escale al ancho de la etiqueta sin deformarse.
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  svg.style.width = '100%';
  svg.style.height = 'auto';
  return svg.outerHTML;
}
