'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  PlusIcon,
  TrashIcon,
  QuestionMarkCircleIcon,
  MagnifyingGlassIcon,
} from '@heroicons/react/24/outline';
import Button from '@/components/ui/Button';
import { useToast } from '@/context/toastContext';
import {
  getEcommerceFaqProducts,
  updateProductFaq,
} from '@/lib/api/routes/inventory';

const inputClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-orange-500';

const MAX_FAQ = 20;

function normalizeFaq(list) {
  return (Array.isArray(list) ? list : []).map((f) => ({
    q: f?.q || '',
    a: f?.a || '',
    open: f?.open === true,
  }));
}

export default function FaqManager() {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState('');
  const [faq, setFaq] = useState([]);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await getEcommerceFaqProducts();
      setProducts(res?.data || []);
    } catch (e) {
      toast.show({
        type: 'error',
        message: e?.message || 'No se pudieron cargar los productos.',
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
    () => products.find((p) => String(p.id) === String(selectedId)),
    [products, selectedId],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) => (p.name || '').toLowerCase().includes(q));
  }, [products, query]);

  const onSelect = (id) => {
    setSelectedId(id);
    const prod = products.find((p) => String(p.id) === String(id));
    setFaq(normalizeFaq(prod?.faq));
  };

  const setAt = (idx, patch) =>
    setFaq((prev) => prev.map((f, i) => (i === idx ? { ...f, ...patch } : f)));

  // Solo UNA FAQ puede quedar abierta por defecto (se comporta como radio).
  const setOpenOnly = (idx, checked) =>
    setFaq((prev) =>
      prev.map((f, i) => ({ ...f, open: checked ? i === idx : false })),
    );

  const addFaq = () =>
    setFaq((prev) =>
      prev.length >= MAX_FAQ ? prev : [...prev, { q: '', a: '', open: false }],
    );

  const removeFaq = (idx) =>
    setFaq((prev) => prev.filter((_, i) => i !== idx));

  const save = async () => {
    const clean = faq
      .map((f) => ({
        q: (f.q || '').trim(),
        a: (f.a || '').trim(),
        ...(f.open ? { open: true } : {}),
      }))
      .filter((f) => f.q && f.a);

    setSaving(true);
    try {
      const res = await updateProductFaq(selectedId, clean);
      const savedFaq = normalizeFaq(res?.data?.faq);
      setFaq(savedFaq);
      // refleja el cambio en la lista en memoria (sin recargar todo)
      setProducts((prev) =>
        prev.map((p) =>
          String(p.id) === String(selectedId) ? { ...p, faq: savedFaq } : p,
        ),
      );
      toast.show({ type: 'success', message: 'Preguntas frecuentes guardadas.' });
    } catch (e) {
      toast.show({
        type: 'error',
        message: e?.message || 'No se pudieron guardar las preguntas.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mt-5 space-y-5">
      <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <QuestionMarkCircleIcon className="mt-0.5 h-6 w-6 shrink-0 text-orange-500" />
          <div>
            <h2 className="text-base font-semibold text-gray-800">
              Preguntas frecuentes por producto
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Elige un producto para gestionar sus preguntas. Aparecen en la
              ficha de la tienda y Google puede mostrarlas como resultado
              enriquecido (FAQ).
            </p>
          </div>
        </div>

        <div className="mt-4">
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Producto
          </label>
          {loading ? (
            <p className="text-sm text-gray-400">Cargando productos…</p>
          ) : products.length === 0 ? (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              Aún no hay productos publicados en la tienda online. Activa
              “Habilitar en tienda online” en un producto para gestionar sus
              preguntas aquí.
            </p>
          ) : (
            <>
              <div className="relative">
                <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar producto por nombre…"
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
                    {filtered.map((p) => {
                      const active = String(p.id) === String(selectedId);
                      return (
                        <li key={p.id}>
                          <button
                            type="button"
                            onClick={() => onSelect(p.id)}
                            className={`flex w-full items-center gap-3 px-3 py-2 text-left text-sm transition ${
                              active
                                ? 'bg-orange-50 text-orange-700'
                                : 'text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            {p.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={p.image}
                                alt=""
                                className="h-8 w-8 flex-none rounded object-cover"
                              />
                            ) : (
                              <span className="h-8 w-8 flex-none rounded bg-gray-100" />
                            )}
                            <span className="flex-1 truncate">{p.name}</span>
                            {p.faq?.length > 0 && (
                              <span
                                className={`flex-none rounded-full px-2 py-0.5 text-xs font-semibold ${
                                  active
                                    ? 'bg-orange-100 text-orange-700'
                                    : 'bg-gray-100 text-gray-500'
                                }`}
                              >
                                {p.faq.length} FAQ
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
                {filtered.length} de {products.length} productos
              </p>
            </>
          )}
        </div>
      </section>

      {selected && (
        <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            {selected.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={selected.image}
                alt={selected.name}
                className="h-12 w-12 rounded-lg object-cover"
              />
            )}
            <div>
              <p className="text-sm font-semibold text-gray-800">
                {selected.name}
              </p>
              <p className="text-xs text-gray-500">
                {faq.length} {faq.length === 1 ? 'pregunta' : 'preguntas'} ·
                máximo {MAX_FAQ}
              </p>
            </div>
          </div>

          <p className="mb-3 text-xs text-gray-500">
            Marca <b>“Abrir por defecto”</b> en UNA pregunta para que aparezca
            desplegada al entrar a la ficha.
          </p>

          <div className="space-y-3">
            {faq.length === 0 && (
              <p className="text-sm text-gray-400">
                Este producto aún no tiene preguntas. Agrega la primera abajo.
              </p>
            )}

            {faq.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-gray-200 p-3"
              >
                <div className="flex items-start gap-2">
                  <span className="mt-2 text-xs font-bold text-gray-300">
                    {idx + 1}
                  </span>
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={item.q}
                      maxLength={200}
                      placeholder="Pregunta (ej. ¿Cuánto tarda el envío?)"
                      onChange={(e) => setAt(idx, { q: e.target.value })}
                      className={inputClass}
                    />
                    <textarea
                      value={item.a}
                      rows={3}
                      maxLength={1200}
                      placeholder="Respuesta…"
                      onChange={(e) => setAt(idx, { a: e.target.value })}
                      className={inputClass}
                    />
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-gray-600">
                      <input
                        type="checkbox"
                        checked={!!item.open}
                        onChange={(e) => setOpenOnly(idx, e.target.checked)}
                        className="h-4 w-4 rounded border-gray-300 text-orange-500 focus:ring-orange-400"
                      />
                      Abrir por defecto en la ficha
                    </label>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFaq(idx)}
                    title="Eliminar pregunta"
                    className="rounded-lg p-1.5 text-red-500 transition hover:bg-red-50"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <Button
              variant="add"
              icon={PlusIcon}
              type="button"
              onClick={addFaq}
              disabled={faq.length >= MAX_FAQ}
            >
              Agregar pregunta
            </Button>
            <Button
              variant="primary"
              type="button"
              onClick={save}
              loading={saving}
            >
              {saving ? 'Guardando…' : 'Guardar preguntas'}
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
