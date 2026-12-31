import { describe, it, expect } from 'vitest';
import {
  DEFAULT_LABEL_TEMPLATE,
  mergeTemplate,
  labelCellHtml,
  labelSheetHtml,
  expandLabels,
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

describe('labelSheetHtml', () => {
  it('maqueta la grilla con el número de columnas', () => {
    const html = labelSheetHtml([{ name: 'A', code: '', price: 0 }], {
      columns: 2,
      labelWidthMm: 35,
    });
    expect(html).toContain('repeat(2, 35mm)');
    expect(html).toContain('window.print()');
  });
});
