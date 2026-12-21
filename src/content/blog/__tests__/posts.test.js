import { describe, it, expect } from 'vitest';
import { POSTS, getAllPosts, getPostBySlug } from '@/content/blog/posts';
import { getSolutionBySlug } from '@/content/landings/solutions';

// Integridad del blog SEO: cada post completo y único, y sus enlaces internos a
// /soluciones deben apuntar a landings que existen (si no, serían enlaces rotos).
describe('blog posts (SEO)', () => {
  it('todo post tiene los campos obligatorios bien formados', () => {
    for (const p of getAllPosts()) {
      expect(p.slug, 'slug').toMatch(/^[a-z0-9-]+$/);
      expect(p.title, `title de ${p.slug}`).toBeTruthy();
      expect(p.description, `description de ${p.slug}`).toBeTruthy();
      expect(Array.isArray(p.keywords) && p.keywords.length, `keywords de ${p.slug}`).toBeTruthy();
      expect(p.date, `date de ${p.slug}`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Array.isArray(p.sections) && p.sections.length, `sections de ${p.slug}`).toBeTruthy();
      for (const s of p.sections) {
        expect(s.h2, `h2 en ${p.slug}`).toBeTruthy();
        expect(Array.isArray(s.body) && s.body.length, `body en ${p.slug}`).toBeTruthy();
      }
    }
  });

  it('no hay slugs ni títulos duplicados', () => {
    const slugs = POSTS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    const titles = POSTS.map((p) => p.title);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('cada enlace a /soluciones apunta a una landing existente', () => {
    for (const p of POSTS) {
      for (const sol of p.solutions || []) {
        expect(getSolutionBySlug(sol), `solution ${sol} en post ${p.slug}`).not.toBeNull();
      }
    }
  });

  it('existe el artículo "cómo llevar las cuentas de un negocio pequeño"', () => {
    const post = getPostBySlug('como-llevar-las-cuentas-de-un-negocio-pequeno');
    expect(post).not.toBeNull();
    expect(post.solutions).toContain('llevar-las-cuentas-de-mi-negocio');
    expect(post.keywords).toContain('cómo llevar las cuentas de un negocio');
  });

  it('existe el artículo "cómo organizar las citas de tu negocio"', () => {
    const post = getPostBySlug('como-organizar-las-citas-de-tu-negocio');
    expect(post).not.toBeNull();
    expect(post.solutions).toContain('software-de-citas-y-agendamiento');
    expect(post.keywords).toContain('cómo organizar las citas de mi negocio');
  });
});
