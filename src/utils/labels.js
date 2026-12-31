import { barcodeSvgMarkup } from './barcode';
import { formatCOP } from '@/lib/api/utils/utils';

// Motor de ETIQUETAS de producto para impresora térmica (JALTECH 2 en 1, 80 mm).
//
// Mismo patrón que printFiscalInvoice: generamos HTML + CSS y lo mandamos a un
// iframe oculto que se imprime solo. La impresora va instalada en el sistema y
// el tamaño de etiqueta se fija en su driver; aquí maquetamos una HOJA con una
// grilla de 1 o 2 COLUMNAS (según el rollo que tenga cargado el cliente) donde
// cada celda es una etiqueta en milímetros.
//
// El MISMO builder (labelCellHtml) se usa para la vista previa del diseñador y
// para la impresión, así lo que se ve es exactamente lo que sale impreso.

// Plantilla por defecto: nombre arriba, código de barras al medio, precio abajo
// (como lo pidió el cliente). El diseñador (fase siguiente) deja cambiar todo
// esto y lo guarda por empresa.
export const DEFAULT_LABEL_TEMPLATE = {
  columns: 2, // 1 o 2 columnas según el papel
  labelWidthMm: 35,
  labelHeightMm: 25,
  gapMm: 2, // separación entre etiquetas
  paddingMm: 1.5, // margen interno de cada etiqueta
  format: 'CODE128', // simbología (CODE128 | EAN13 | CODE39)
  order: ['name', 'barcode', 'price'], // de arriba hacia abajo
  showName: true,
  nameSize: 9, // pt
  showBarcode: true,
  barHeight: 32, // alto de las barras (px, jsbarcode)
  showValue: true, // muestra el número bajo las barras
  showPrice: true,
  priceSize: 12, // pt
  showStoreName: false, // línea opcional con el nombre de la tienda
  storeName: '',
};

export function mergeTemplate(tpl) {
  return { ...DEFAULT_LABEL_TEMPLATE, ...(tpl || {}) };
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Contenido interno de UNA etiqueta (sin el recuadro), según el orden y los
// campos activos de la plantilla. label = { name, code, price }.
function labelPieces(label, tpl) {
  const t = mergeTemplate(tpl);
  const pieces = {};

  if (t.showStoreName && t.storeName) {
    pieces.store = `<div class="lbl-store">${escapeHtml(t.storeName)}</div>`;
  }

  if (t.showName) {
    pieces.name = `<div class="lbl-name" style="font-size:${t.nameSize}pt">${escapeHtml(
      label.name,
    )}</div>`;
  }

  if (t.showBarcode) {
    const svg = label.code
      ? barcodeSvgMarkup(label.code, {
          format: t.format,
          height: t.barHeight,
          displayValue: t.showValue,
          fontSize: 12,
          bar: 2,
          margin: 0,
        })
      : '';
    pieces.barcode = `<div class="lbl-bc">${
      svg || '<span class="lbl-missing">Sin código</span>'
    }</div>`;
  }

  if (t.showPrice) {
    pieces.price = `<div class="lbl-price" style="font-size:${t.priceSize}pt">${formatCOP(
      label.price,
    )}</div>`;
  }

  const ordered = (t.order || ['name', 'barcode', 'price'])
    .map((k) => pieces[k])
    .filter(Boolean);
  // La línea de tienda, si está activa, va siempre arriba del todo.
  return [pieces.store, ...ordered].filter(Boolean).join('');
}

// Recuadro de una etiqueta con su tamaño en mm (para grilla e impresión).
export function labelCellHtml(label, tpl) {
  const t = mergeTemplate(tpl);
  return `<div class="label" style="width:${t.labelWidthMm}mm;height:${t.labelHeightMm}mm;padding:${t.paddingMm}mm">${labelPieces(
    label,
    t,
  )}</div>`;
}

// CSS compartido (vista previa e impresión) para que coincidan 1 a 1.
export function labelStyles(tpl) {
  const t = mergeTemplate(tpl);
  return `
    .label-grid {
      display: grid;
      grid-template-columns: repeat(${t.columns}, ${t.labelWidthMm}mm);
      gap: ${t.gapMm}mm;
      justify-content: start;
    }
    .label {
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.6mm;
      overflow: hidden;
      break-inside: avoid;
      page-break-inside: avoid;
      color: #000;
      font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif;
      text-align: center;
    }
    .lbl-store { font-weight: 700; font-size: 8pt; line-height: 1.05; }
    .lbl-name {
      font-weight: 600; line-height: 1.05; width: 100%;
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .lbl-bc { width: 100%; display: flex; justify-content: center; }
    .lbl-bc svg { width: 100%; height: auto; max-height: 100%; }
    .lbl-missing { font-size: 8pt; color: #b91c1c; }
    .lbl-price { font-weight: 800; line-height: 1.05; }
  `;
}

// Documento HTML completo de la hoja de etiquetas (se imprime solo).
export function labelSheetHtml(labels, tpl) {
  const t = mergeTemplate(tpl);
  const cells = (labels || []).map((l) => labelCellHtml(l, t)).join('');
  return `
  <html>
    <head>
      <title>Etiquetas</title>
      <style>
        * { margin: 0; padding: 0; }
        body { background: #fff; }
        @page { margin: 0; }
        @media print { body { margin: 0; } }
        ${labelStyles(t)}
      </style>
    </head>
    <body>
      <div class="label-grid">${cells}</div>
      <script>
        function doPrint(){ window.focus(); window.print(); setTimeout(function(){ window.close(); }, 400); }
        window.onload = function(){ setTimeout(doPrint, 60); };
      </script>
    </body>
  </html>`;
}

// Expande una lista de productos a etiquetas repetidas según su cantidad de
// copias. items = [{ name, code, price, copies }].
export function expandLabels(items) {
  const out = [];
  (items || []).forEach((it) => {
    const n = Math.max(0, Math.min(500, Number(it.copies) || 0));
    for (let i = 0; i < n; i++) {
      out.push({ name: it.name, code: it.code, price: it.price });
    }
  });
  return out;
}

// Dispara la impresión: crea un iframe oculto, escribe la hoja y esta se imprime
// sola. Devuelve false si no hay etiquetas que imprimir.
export function printLabels(labels, tpl) {
  if (typeof document === 'undefined') return false;
  const list = labels || [];
  if (!list.length) return false;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const d = iframe.contentWindow.document;
  d.open();
  d.write(labelSheetHtml(list, tpl));
  d.close();

  // Limpia el iframe cuando termina (se cierra solo desde su propio script).
  setTimeout(() => {
    try {
      document.body.removeChild(iframe);
    } catch {
      /* ya removido */
    }
  }, 8000);
  return true;
}
