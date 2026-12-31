import { describe, it, expect } from 'vitest';
import { getFormFieldsInventory } from '../inventory.config';

// ACCESORIOS hereda los valores base, que incluyen barcode: true.
const usuarioAccesorios = { company: { type: 'ACCESORIOS' } };

describe('getFormFieldsInventory - campo código de barras', () => {
  it('oculta el código de barras al crear (no llega ningún valor)', () => {
    const fields = getFormFieldsInventory(usuarioAccesorios);
    expect(fields.some((f) => f.name === 'barcode')).toBe(false);
  });

  it('lo mantiene oculto en edición si el producto aún no tiene código', () => {
    const fields = getFormFieldsInventory(usuarioAccesorios, { barcode: '' });
    expect(fields.some((f) => f.name === 'barcode')).toBe(false);
  });

  it('lo muestra en edición una vez que el código ya se generó', () => {
    const fields = getFormFieldsInventory(usuarioAccesorios, {
      barcode: '2000000000404',
    });
    expect(fields.some((f) => f.name === 'barcode')).toBe(true);
  });

  it('nunca lo muestra en verticales que no lo soportan, aunque llegue un valor', () => {
    const usuarioServicios = { company: { type: 'SERVICIOS' } };
    const fields = getFormFieldsInventory(usuarioServicios, {
      barcode: '2000000000404',
    });
    expect(fields.some((f) => f.name === 'barcode')).toBe(false);
  });
});
