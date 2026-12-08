'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  MagnifyingGlassIcon,
  TagIcon,
} from '@heroicons/react/24/outline';
import Button from '@/components/ui/Button';
import { useToast } from '@/context/toastContext';
import {
  getSeoCategories,
  updateCategorySeo,
} from '@/lib/api/routes/categories';

const inputClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-orange-500';

// Límites recomendados para que Google no corte el texto (coinciden con el back).
const META_TITLE_MAX = 70;
const META_DESC_MAX = 320;
const INTRO_MAX = 800;
const BODY_MAX = 8000;

function normalizeSeo(seo) {
  const s = seo || {};
  return {
    metaTitle: s.metaTitle || '',
    metaDescription: s.metaDescription || '',
    intro: s.intro || '',
    body: s.body || '',
  };
}

function Counter({ value, max, soft }) {
  // soft: longitud ideal (p. ej. 60 para el título); si se pasa, en ámbar.
  const len = (value || '').length;
  const over = soft && len > soft;
  return (
    <span
      className={`text-xs ${
        len > max ? 'text-red-500' : over ? 'text-amber-500' : 'text-gray-400'
      }`}
    >
      {len}
      {soft ? ` / ${soft} ideal` : ''} · máx {max}
    </span>
  );
}

export default function CategorySeoManager() {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState('');
  const [form, setForm] = useState(normalizeSeo(null));
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await getSeoCategories();
      setCategories(res?.data || []);
    } catch (e) {
      toast.show({
        type: 'error',
        message: e?.message || 'No se pudieron cargar las categorías.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selected = useMemo(
    () => categories.find((c) => String(c.id) === String(selectedId)),
    [categories, selectedId],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((c) => (c.name || '').toLowerCase().includes(q));
  }, [categories, query]);

  const hasContent = (seo) =>
    !!(seo?.metaTitle || seo?.metaDescription || seo?.intro || seo?.body);

  const onSelect = (id) => {
    setSelectedId(id);
    const cat = categories.find((c) => String(c.id) === String(id));
    setForm(normalizeSeo(cat?.seo));
  };

  const setField = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  const save = async () => {
    const payload = {
      metaTitle: form.metaTitle.trim(),
      metaDescription: form.metaDescription.trim(),
      intro: form.intro.trim(),
      body: form.body.trim(),
    };
    setSaving(true);
    try {
      const res = await updateCategorySeo(selectedId, payload);
      const savedSeo = normalizeSeo(res?.data?.seo);
      setForm(savedSeo);
      setCategories((prev) =>
        prev.map((c) =>
          String(c.id) === String(selectedId)
            ? { ...c, seo: res?.data?.seo || {} }
            : c,
        ),
      );
      toast.show({ type: 'success', message: 'Texto SEO guardado.' });
    } catch (e) {
      toast.show({
        type: 'error',
        message: e?.message || 'No se pudo guardar el texto SEO.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mt-5 space-y-5">
      <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <TagIcon className="mt-0.5 h-6 w-6 shrink-0 text-orange-500" />
          <div>
            <h2 className="text-base font-semibold text-gray-800">
              Texto SEO de categorías
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Mejora el posicionamiento de cada categoría: título y descripción
              para Google, una introducción arriba de los productos y un texto
              extenso al pie de la página.
            </p>
          </div>
        </div>

        <div className="mt-4">
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Categoría
          </label>
          {loading ? (
            <p className="text-sm text-gray-400">Cargando categorías…</p>
          ) : categories.length === 0 ? (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              Aún no hay categorías en tu tienda.
            </p>
          ) : (
            <>
              <div className="relative">
                <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar categoría por nombre…"
                  className={`${inputClass} pl-9`}
                />
              </div>

              <div className="mt-2 max-h-72 overflow-y-auto rounded-lg border border-gray-200">
                {filtered.length === 0 ? (
                  <p className="px-3 py-4 text-center text-sm text-gray-400">
                    Sin coincidencias para “{query}”.
                  </p>
                ) : (
                  <ul className="divide-y divide-gray-100">
                    {filtered.map((c) => {
                      const active = String(c.id) === String(selectedId);
                      return (
                        <li key={c.id}>
                          <button
                            type="button"
                            onClick={() => onSelect(c.id)}
                            className={`flex w-full items-center gap-3 px-3 py-2 text-left text-sm transition ${
                              active
                                ? 'bg-orange-50 text-orange-700'
                                : 'text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            <span className="flex-1 truncate">{c.name}</span>
                            {hasContent(c.seo) && (
                              <span
                                className={`flex-none rounded-full px-2 py-0.5 text-xs font-semibold ${
                                  active
                                    ? 'bg-orange-100 text-orange-700'
                                    : 'bg-green-100 text-green-700'
                                }`}
                              >
                                SEO
                              </span>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
              <p className="mt-1 text-xs text-gray-400">
                {filtered.length} de {categories.length} categorías
              </p>
            </>
          )}
        </div>
      </section>

      {selected && (
        <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
          <p className="mb-4 text-sm font-semibold text-gray-800">
            {selected.name}
          </p>

          <div className="space-y-5">
            {/* --- Para Google (no visible en la página) --- */}
            <div className="rounded-xl border border-gray-100 bg-gray-50/60 p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Para Google (no visible en la página)
              </p>
              <label className="mb-1 flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">
                  Meta título
                </span>
                <Counter value={form.metaTitle} max={META_TITLE_MAX} soft={60} />
              </label>
              <input
                type="text"
                value={form.metaTitle}
                maxLength={META_TITLE_MAX}
                onChange={(e) => setField('metaTitle', e.target.value)}
                placeholder="Ej. Herramientas eléctricas y manuales | Tu Tienda"
                className={inputClass}
              />

              <label className="mb-1 mt-3 flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">
                  Meta descripción
                </span>
                <Counter
                  value={form.metaDescription}
                  max={META_DESC_MAX}
                  soft={160}
                />
              </label>
              <textarea
                value={form.metaDescription}
                rows={3}
                maxLength={META_DESC_MAX}
                onChange={(e) => setField('metaDescription', e.target.value)}
                placeholder="Resumen atractivo de la categoría para los resultados de búsqueda."
                className={inputClass}
              />
            </div>

            {/* --- Visible en la página --- */}
            <div>
              <label className="mb-1 flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">
                  Introducción (arriba de los productos)
                </span>
                <Counter value={form.intro} max={INTRO_MAX} />
              </label>
              <textarea
                value={form.intro}
                rows={3}
                maxLength={INTRO_MAX}
                onChange={(e) => setField('intro', e.target.value)}
                placeholder="Texto corto de presentación que se muestra antes del listado."
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1 flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">
                  Texto SEO extenso (al pie de la categoría)
                </span>
                <Counter value={form.body} max={BODY_MAX} />
              </label>
              <textarea
                value={form.body}
                rows={10}
                maxLength={BODY_MAX}
                onChange={(e) => setField('body', e.target.value)}
                placeholder="Texto largo para posicionar. Puedes usar HTML básico (<p>, <h2>, <strong>, listas…)."
                className={`${inputClass} font-mono text-xs leading-relaxed`}
              />
              <p className="mt-1 text-xs text-gray-400">
                Admite HTML básico (párrafos, subtítulos, negritas, listas y
                enlaces). Se muestra al final, debajo de los productos.
              </p>
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <Button
              variant="primary"
              type="button"
              onClick={save}
              loading={saving}
            >
              {saving ? 'Guardando…' : 'Guardar texto SEO'}
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
