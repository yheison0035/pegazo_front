import { describe, it, expect } from 'vitest';
import {
  generateInternalBarcode,
  isValidForFormat,
} from '@/utils/barcode';

describe('generateInternalBarcode', () => {
  it('genera 13 dígitos válidos como EAN-13', () => {
    const code = generateInternalBarcode(5);
    expect(code).toHaveLength(13);
    expect(/^\d{13}$/.test(code)).toBe(true);
    expect(isValidForFormat(code, 'EAN13')).toBe(true);
  });

  it('ids distintos producen códigos distintos', () => {
    expect(generateInternalBarcode(1)).not.toBe(generateInternalBarcode(2));
  });

  it('usa el prefijo interno 20', () => {
    expect(generateInternalBarcode(42).startsWith('20')).toBe(true);
  });
});

describe('isValidForFormat', () => {
  it('CODE128 acepta texto no vacío y rechaza vacío', () => {
    expect(isValidForFormat('ABC-123', 'CODE128')).toBe(true);
    expect(isValidForFormat('', 'CODE128')).toBe(false);
    expect(isValidForFormat('   ', 'CODE128')).toBe(false);
  });

  it('EAN13 exige 13 dígitos con control correcto', () => {
    const valid = generateInternalBarcode(99);
    expect(isValidForFormat(valid, 'EAN13')).toBe(true);
    // Rompemos el dígito de control.
    const broken = valid.slice(0, 12) + ((Number(valid[12]) + 1) % 10);
    expect(isValidForFormat(broken, 'EAN13')).toBe(false);
    expect(isValidForFormat('12345', 'EAN13')).toBe(false);
  });
});
