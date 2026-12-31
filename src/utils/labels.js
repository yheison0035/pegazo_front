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

// Ancho de una FILA de etiquetas (columnas + separaciones). En un rollo de 2
// columnas, esta fila es lo que el sensor de gap ve como una "etiqueta".
export function rowWidthMm(tpl) {
  const t = mergeTemplate(tpl);
  const cols = t.columns || 1;
  return cols * t.labelWidthMm + (cols - 1) * t.gapMm;
}

// CSS compartido (vista previa e impresión) para que coincidan 1 a 1.
// IMPORTANTE: aquí NO va ninguna regla @page (este CSS también se inyecta en la
// vista previa dentro del CRM; un @page cambiaría la impresión de todo el panel).
// El @page vive solo en la hoja de impresión (labelSheetHtml), que es un iframe
// aislado.
export function labelStyles(tpl) {
  const t = mergeTemplate(tpl);
  return `
    .label-row {
      display: flex;
      gap: ${t.gapMm}mm;
      width: ${rowWidthMm(t)}mm;
      height: ${t.labelHeightMm}mm;
      align-items: stretch;
      break-inside: avoid;
      page-break-inside: avoid;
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

// Agrupa las etiquetas en FILAS de `columns` (para 1 o 2 columnas del rollo).
export function chunkRows(labels, columns) {
  const cols = Math.max(1, columns || 1);
  const rows = [];
  for (let i = 0; i < (labels || []).length; i += cols) {
    rows.push(labels.slice(i, i + cols));
  }
  return rows;
}

// Documento HTML completo de la hoja de etiquetas (se imprime solo).
//
// Modelo de impresión: UNA FILA POR PÁGINA, con el tamaño de página EXACTO de
// la fila (ancho de las columnas × alto de la etiqueta). Así cada etiqueta cae
// justo en su espacio físico y el sensor de gap de la térmica avanza una
// etiqueta por página — sin que una etiqueta quede partida entre dos. Funciona
// igual con una impresora de etiquetas de sobremesa cuyo driver tenga fijado el
// tamaño de la etiqueta.
export function labelSheetHtml(labels, tpl) {
  const t = mergeTemplate(tpl);
  const rows = chunkRows(labels || [], t.columns);
  const rowsHtml = rows
    .map(
      (row) =>
        `<div class="label-row">${row.map((l) => labelCellHtml(l, t)).join('')}</div>`,
    )
    .join('');
  const pageW = rowWidthMm(t);
  const pageH = t.labelHeightMm;
  return `
  <html>
    <head>
      <title>Etiquetas</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html, body { background: #fff; }
        /* Página = una fila de etiquetas, del tamaño exacto del papel. */
        @page { size: ${pageW}mm ${pageH}mm; margin: 0; }
        .label-row { page-break-after: always; break-after: page; }
        .label-row:last-child { page-break-after: auto; break-after: auto; }
        ${labelStyles(t)}
      </style>
    </head>
    <body>
      ${rowsHtml}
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

// =====================================================================
// DESCARGA de la etiqueta como ARCHIVO (para llevarla a otra plataforma
// de impresión: software de la impresora, BarTender, NiceLabel, etc.).
// Reutiliza EXACTAMENTE el mismo render que la vista previa / impresión,
// así el sticker descargado se ve igual que lo que saldría impreso.
// =====================================================================

// SVG autónomo de UNA etiqueta: el diseño (HTML + CSS) va embebido en un
// <foreignObject>. El lienzo se mide en px a 96 dpi a partir de los mm reales,
// para que al importarlo mantenga su proporción. label = { name, code, price }.
export function labelStandaloneSvg(label, tpl) {
  const t = mergeTemplate(tpl);
  const pxPerMm = 96 / 25.4;
  const w = Math.max(1, Math.round(t.labelWidthMm * pxPerMm));
  const h = Math.max(1, Math.round(t.labelHeightMm * pxPerMm));
  const inner = `<style>${labelStyles(t)}</style>${labelCellHtml(label, t)}`;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" ` +
    `viewBox="0 0 ${w} ${h}">` +
    `<rect width="100%" height="100%" fill="#ffffff"/>` +
    `<foreignObject x="0" y="0" width="${w}" height="${h}">` +
    `<div xmlns="http://www.w3.org/1999/xhtml" ` +
    `style="width:100%;height:100%;background:#fff">${inner}</div>` +
    `</foreignObject></svg>`;
  return { svg, w, h };
}

function triggerDownload(url, filename, revoke) {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  if (revoke) setTimeout(() => URL.revokeObjectURL(url), 2000);
}

// Descarga la etiqueta como SVG vectorial (escalable, ideal para reajustar el
// tamaño en la otra plataforma sin perder nitidez).
export function downloadLabelSvgFile(label, tpl, filename = 'etiqueta') {
  if (typeof document === 'undefined') return false;
  const { svg } = labelStandaloneSvg(label, tpl);
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, `${filename}.svg`, true);
  return true;
}

// Descarga la etiqueta como PNG de alta resolución (universal: lo importa
// cualquier software de etiquetas). scale 4 ≈ 384 dpi, nítido para térmica.
export function downloadLabelPngFile(label, tpl, filename = 'etiqueta', scale = 4) {
  if (typeof document === 'undefined') return Promise.resolve(false);
  return new Promise((resolve, reject) => {
    const { svg, w, h } = labelStandaloneSvg(label, tpl);
    const src =
      'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(w * scale);
        canvas.height = Math.round(h * scale);
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
        ctx.drawImage(img, 0, 0);
        canvas.toBlob((blob) => {
          if (!blob) {
            reject(new Error('no-blob'));
            return;
          }
          const url = URL.createObjectURL(blob);
          triggerDownload(url, `${filename}.png`, true);
          resolve(true);
        }, 'image/png');
      } catch (e) {
        reject(e);
      }
    };
    img.onerror = () => reject(new Error('img-error'));
    img.src = src;
  });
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
