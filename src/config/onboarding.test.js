import { describe, it, expect } from 'vitest';
import {
  ONBOARDING_FAMILIES,
  ONBOARDING_REFINEMENTS,
  recommendSetup,
  refinementsFor,
} from './onboarding';
import { BUSINESS_TYPES } from './businessTypes';
import { MODULE_DEPENDENCIES, pruneOrphanModules } from './modules';

const hasOrphan = (mods) => {
  const s = new Set(mods);
  for (const k of mods)
    for (const d of MODULE_DEPENDENCIES[k] || []) if (!s.has(d)) return true;
  return false;
};

describe('Asistente de alta: clasificación de familias', () => {
  it('cada tipo listado en una familia existe en BUSINESS_TYPES', () => {
    for (const fam of ONBOARDING_FAMILIES) {
      const malos = fam.types.filter((t) => !BUSINESS_TYPES[t]);
      expect({ familia: fam.key, malos }).toEqual({ familia: fam.key, malos: [] });
    }
  });
  it('toda vertical real está en exactamente una familia', () => {
    const cubiertos = new Set(ONBOARDING_FAMILIES.flatMap((f) => f.types));
    const faltan = Object.keys(BUSINESS_TYPES).filter((t) => !cubiertos.has(t));
    // ZORVEX es etiqueta propia sin vertical operativa; se permite fuera.
    expect(faltan.filter((t) => t !== 'ZORVEX')).toEqual([]);
  });
});

describe('Asistente de alta: motor de recomendación', () => {
  it('con respuestas por defecto, cada vertical da un set coherente (sin huérfanos)', () => {
    for (const type of Object.keys(BUSINESS_TYPES)) {
      const { modules } = recommendSetup({ type });
      expect({ type, orphan: hasOrphan(modules) }).toEqual({ type, orphan: false });
    }
  });
  it('tipo desconocido cae a COMERCIO sin romper', () => {
    expect(recommendSetup({ type: 'NO_EXISTE' }).type).toBe('COMERCIO');
    expect(recommendSetup(undefined).type).toBe('COMERCIO');
  });
  it('recortar fiado y devoluciones quita cartera y returns', () => {
    const { modules } = recommendSetup({
      type: 'COMERCIO',
      refinements: { fiado: false, devoluciones: false },
    });
    expect(modules).not.toContain('cartera');
    expect(modules).not.toContain('returns');
    expect(modules).toContain('sales');
  });
  it('activar citas en un retail añade servicios Y agenda (dependencia)', () => {
    const { modules } = recommendSetup({
      type: 'COMERCIO',
      refinements: { citas: true },
    });
    expect(modules).toContain('services');
    expect(modules).toContain('appointments');
    expect(hasOrphan(modules)).toBe(false);
  });
  it('quitar compras elimina proveedores y compras', () => {
    const { modules } = recommendSetup({
      type: 'COMERCIO',
      refinements: { compras: false },
    });
    expect(modules).not.toContain('purchases');
    expect(modules).not.toContain('providers');
  });
  it('los flags de config se activan según las respuestas', () => {
    const { config } = recommendSetup({
      type: 'COMERCIO',
      refinements: { online: true, contabilidad: true, loyalty: true, caja: true },
    });
    expect(config).toMatchObject({
      websiteWanted: true,
      accountingEnabled: true,
      loyaltyEnabled: true,
      requireCashOpen: true,
    });
  });
  it('el set recomendado es un subconjunto coherente de módulos conocidos', () => {
    const { modules } = recommendSetup({ type: 'ROPA', refinements: { citas: true } });
    // igual al que daría la poda directa (idempotente)
    expect(pruneOrphanModules(modules)).toEqual(modules);
  });
});

describe('Asistente de alta: refinementsFor', () => {
  it('no ofrece citas a parqueadero/financiera/inmobiliaria', () => {
    for (const t of ['PARQUEADERO', 'FINANCIERA', 'INMOBILIARIA']) {
      const keys = refinementsFor(t).map((r) => r.key);
      expect({ t, citas: keys.includes('citas') }).toEqual({ t, citas: false });
    }
  });
  it('el default de un refinamiento refleja si la vertical ya trae el módulo', () => {
    // COMERCIO trae cartera -> default true; CUADROS no -> default false.
    const comercio = refinementsFor('COMERCIO').find((r) => r.key === 'fiado');
    const cuadros = refinementsFor('CUADROS').find((r) => r.key === 'fiado');
    expect(comercio.default).toBe(true);
    expect(cuadros.default).toBe(false);
  });
  it('toda pregunta de refinamiento tiene texto', () => {
    for (const r of ONBOARDING_REFINEMENTS) expect(!!r.question).toBe(true);
  });
});
