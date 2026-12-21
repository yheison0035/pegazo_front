import { describe, it, expect } from 'vitest';
import {
  SOLUTIONS,
  getAllSolutions,
  getSolutionBySlug,
} from '@/content/landings/solutions';

// Integridad del contenido SEO de /soluciones: cada landing debe estar completa
// y ser única (Google penaliza slugs y metaTitles duplicados), y la nueva
// landing de citas/agendamiento debe existir.
describe('solutions (landings SEO)', () => {
  it('toda landing tiene los campos obligatorios bien formados', () => {
    for (const s of getAllSolutions()) {
      expect(s.slug, 'slug').toMatch(/^[a-z0-9-]+$/);
      expect(s.metaTitle, `metaTitle de ${s.slug}`).toBeTruthy();
      expect(s.h1, `h1 de ${s.slug}`).toBeTruthy();
      expect(s.metaDescription, `metaDescription de ${s.slug}`).toBeTruthy();
      expect(Array.isArray(s.keywords) && s.keywords.length, `keywords de ${s.slug}`).toBeTruthy();
      expect(Array.isArray(s.features) && s.features.length, `features de ${s.slug}`).toBeTruthy();
      expect(Array.isArray(s.faq) && s.faq.length, `faq de ${s.slug}`).toBeTruthy();
    }
  });

  it('no hay slugs ni metaTitles duplicados', () => {
    const slugs = SOLUTIONS.map((s) => s.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    const titles = SOLUTIONS.map((s) => s.metaTitle);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('cada "related" apunta a una landing que existe', () => {
    for (const s of SOLUTIONS) {
      for (const r of s.related || []) {
        expect(getSolutionBySlug(r), `related ${r} de ${s.slug}`).not.toBeNull();
      }
    }
  });

  it('existe la landing de citas y agendamiento (keyword "página de citas")', () => {
    const citas = getSolutionBySlug('software-de-citas-y-agendamiento');
    expect(citas).not.toBeNull();
    expect(citas.keywords).toContain('página de citas');
    expect(citas.related.every((r) => getSolutionBySlug(r))).toBe(true);
  });

  it('existe la landing de "llevar las cuentas de mi negocio"', () => {
    const cuentas = getSolutionBySlug('llevar-las-cuentas-de-mi-negocio');
    expect(cuentas).not.toBeNull();
    expect(cuentas.keywords).toContain('llevar las cuentas de mi negocio');
    expect(cuentas.related.every((r) => getSolutionBySlug(r))).toBe(true);
  });
});
