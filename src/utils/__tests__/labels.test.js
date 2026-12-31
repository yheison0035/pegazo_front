import { describe, it, expect } from 'vitest';
import {
  DEFAULT_LABEL_TEMPLATE,
  mergeTemplate,
  labelCellHtml,
  labelSheetHtml,
  labelStandaloneSvg,
  expandLabels,
  rowWidthMm,
  chunkRows,
} from '@/utils/labels';
import { formatCOP } from '@/lib/api/utils/utils';

describe('mergeTemplate', () => {
  it('rellena los valores por defecto', () => {
    const t = mergeTemplate();
    expect(t.columns).toBe(DEFAULT_LABEL_TEMPLATE.columns);
    expect(t.order).toEqual(['name', 'barcode', 'price']);
  });

  it('respeta los campos que se sobrescriben', () => {
    const t = mergeTemplate({ columns: 1, labelWidthMm: 50 });
    expect(t.columns).toBe(1);
    expect(t.labelWidthMm).toBe(50);
    // Lo no sobrescrito mantiene el default.
    expect(t.labelHeightMm).toBe(DEFAULT_LABEL_TEMPLATE.labelHeightMm);
  });
});

describe('expandLabels', () => {
  it('repite cada producto según sus copias', () => {
    const out = expandLabels([
      { name: 'A', code: '1', price: 1, copies: 3 },
      { name: 'B', code: '2', price: 2, copies: 1 },
    ]);
    expect(out).toHaveLength(4);
    expect(out.filter((l) => l.name === 'A')).toHaveLength(3);
  });

  it('acota copias (negativas a 0, tope 500)', () => {
    expect(expandLabels([{ name: 'A', copies: -5 }])).toHaveLength(0);
    expect(expandLabels([{ name: 'A', copies: 9999 }])).toHaveLength(500);
  });
});

describe('labelCellHtml', () => {
  const label = { name: 'PELUCHE OSO', code: '201234567890', price: 25000 };

  it('incluye nombre, precio y dimensiones en mm', () => {
    const html = labelCellHtml(label, mergeTemplate());
    expect(html).toContain('PELUCHE OSO');
    expect(html).toContain(formatCOP(25000));
    expect(html).toContain('width:35mm');
    expect(html).toContain('height:25mm');
  });

  it('oculta los campos desactivados', () => {
    const html = labelCellHtml(
      label,
      mergeTemplate({ showName: false, showPrice: false }),
    );
    expect(html).not.toContain('PELUCHE OSO');
    expect(html).not.toContain(formatCOP(25000));
  });

  it('escapa el HTML del nombre', () => {
    const html = labelCellHtml(
      { ...label, name: '<b>x</b>' },
      mergeTemplate(),
    );
    expect(html).not.toContain('<b>x</b>');
    expect(html).toContain('&lt;b&gt;');
  });
});

describe('rowWidthMm', () => {
  it('suma columnas y separaciones', () => {
    // 2 col × 35mm + 1 separación × 2mm = 72mm
    expect(rowWidthMm({ columns: 2, labelWidthMm: 35, gapMm: 2 })).toBe(72);
    // 1 columna = ancho de una etiqueta (sin separaciones)
    expect(rowWidthMm({ columns: 1, labelWidthMm: 50, gapMm: 2 })).toBe(50);
  });
});

describe('chunkRows', () => {
  it('agrupa las etiquetas en filas del número de columnas', () => {
    const rows = chunkRows(['a', 'b', 'c', 'd', 'e'], 2);
    expect(rows).toEqual([['a', 'b'], ['c', 'd'], ['e']]);
  });
});

describe('labelStandaloneSvg', () => {
  const label = { name: 'PELUCHE OSO', code: '201234567890', price: 25000 };

  it('genera un SVG autonomo con foreignObject y el contenido de la etiqueta', () => {
    const { svg, w, h } = labelStandaloneSvg(label, mergeTemplate());
    expect(svg).toContain('<svg');
    expect(svg).toContain('<foreignObject');
    // El diseno real de la etiqueta va embebido (mismo render que la impresion).
    expect(svg).toContain('PELUCHE OSO');
    expect(svg).toContain('width:35mm');
    // Lienzo en px a 96 dpi: 35mm ≈ 132px, 25mm ≈ 94px.
    expect(w).toBe(Math.round((35 * 96) / 25.4));
    expect(h).toBe(Math.round((25 * 96) / 25.4));
    expect(svg).toContain(`width="${w}"`);
    expect(svg).toContain(`height="${h}"`);
  });
});

describe('labelSheetHtml', () => {
  it('pagina una fila por página con el tamaño de página exacto', () => {
    const html = labelSheetHtml(
      [
        { name: 'A', code: '', price: 0 },
        { name: 'B', code: '', price: 0 },
        { name: 'C', code: '', price: 0 },
      ],
      { columns: 2, labelWidthMm: 35, labelHeightMm: 25, gapMm: 2 },
    );
    // @page del tamaño exacto de la fila: 72mm × 25mm.
    expect(html).toContain('@page { size: 72mm 25mm; margin: 0; }');
    // Salto de página por fila (3 etiquetas, 2 columnas → 2 filas).
    expect((html.match(/label-row/g) || []).length).toBeGreaterThanOrEqual(2);
    expect(html).toContain('page-break-after: always');
    expect(html).toContain('window.print()');
  });
});
