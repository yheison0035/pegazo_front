'use client';

import { useEffect, useRef, useState } from 'react';
import {
  XMarkIcon,
  PlusIcon,
  TrashIcon,
  CheckCircleIcon,
  StarIcon,
  ShieldCheckIcon,
  SparklesIcon,
  PhotoIcon,
  ArrowUpTrayIcon,
  QuestionMarkCircleIcon,
} from '@heroicons/react/24/outline';
import Button from '@/components/ui/Button';
import { useToast } from '@/context/toastContext';
import { useAuth } from '@/context/authContext';
import { uploadEcommerceMedia } from '@/lib/api/routes/inventory';

// Editor del contenido de la TIENDA ONLINE por producto (opcional). Si todo
// queda vacío, se guarda null y la ficha online funciona igual que siempre.
//   - featured:   "producto estrella" (sección destacada de la tienda)
//   - warranty:   texto de garantía (ej. "6 meses de garantía")
//   - highlights: viñetas llamativas (para pauta)
//   - usage:      bloques "cómo se usa" (imagen/video + título + texto)
export default function EcommerceContentModal({
  open,
  onClose,
  formData,
  setFormData,
  productId,
}) {
  const toast = useToast();
  const { usuario } = useAuth();
  // El editor de FAQ solo se muestra si la plataforma habilitó el componente
  // "faq" para este negocio (nivel comercializable).
  const faqEnabled = !!usuario?.company?.storeComponents?.faq?.enabled;
  const [featured, setFeatured] = useState(false);
  const [warranty, setWarranty] = useState('');
  const [highlights, setHighlights] = useState([]);
  const [usage, setUsage] = useState([]);
  const [faq, setFaq] = useState([]);
  const [uploadingIdx, setUploadingIdx] = useState(null);
  const fileRefs = useRef({});

  useEffect(() => {
    if (!open) return;
    const c = formData?.ecommerceContent || {};
    setFeatured(c.featured === true);
    setWarranty(typeof c.warranty === 'string' ? c.warranty : '');
    setHighlights(Array.isArray(c.highlights) ? [...c.highlights] : []);
    setUsage(
      Array.isArray(c.usage)
        ? c.usage.map((b) => ({
            type: b?.type === 'video' ? 'video' : 'image',
            url: b?.url || '',
            title: b?.title || '',
            text: b?.text || '',
          }))
        : [],
    );
    setFaq(
      Array.isArray(c.faq)
        ? c.faq.map((f) => ({ q: f?.q || '', a: f?.a || '', open: f?.open === true }))
        : [],
    );
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  const save = () => {
    const cleanHighlights = highlights.map((h) => h.trim()).filter(Boolean);
    const cleanUsage = usage
      .filter((b) => b.url && b.url.trim())
      .map((b) => ({
        type: b.type === 'video' ? 'video' : 'image',
        url: b.url.trim(),
        ...(b.title?.trim() ? { title: b.title.trim() } : {}),
        ...(b.text?.trim() ? { text: b.text.trim() } : {}),
      }));

    const cleanFaq = faq
      .map((f) => ({
        q: (f.q || '').trim(),
        a: (f.a || '').trim(),
        ...(f.open ? { open: true } : {}),
      }))
      .filter((f) => f.q && f.a);

    const content = {};
    if (featured) content.featured = true;
    if (warranty.trim()) content.warranty = warranty.trim();
    if (cleanHighlights.length) content.highlights = cleanHighlights;
    if (cleanUsage.length) content.usage = cleanUsage;
    if (cleanFaq.length) content.faq = cleanFaq;

    setFormData({
      ...formData,
      ecommerceContent: Object.keys(content).length ? content : null,
    });
    onClose();
  };

  const setUsageAt = (idx, patch) =>
    setUsage((prev) => prev.map((b, i) => (i === idx ? { ...b, ...patch } : b)));

  const handleUpload = async (idx, files) => {
    const list = Array.from(files || []);
    if (!list.length) return;
    if (!productId) {
      toast.show({
        type: 'warning',
        message: 'Guarda el producto primero para subir imágenes o videos de uso.',
      });
      return;
    }
    setUploadingIdx(idx);
    try {
      const res = await uploadEcommerceMedia(productId, list);
      const media = res?.data || [];
      if (media.length) {
        // El primer archivo rellena el bloque actual; los demás crean bloques.
        setUsage((prev) => {
          const copy = [...prev];
          copy[idx] = { ...copy[idx], url: media[0].url, type: media[0].type };
          for (let i = 1; i < media.length; i++) {
            copy.push({ type: media[i].type, url: media[i].url, title: '', text: '' });
          }
          return copy;
        });
      }
    } catch (e) {
      toast.show({ type: 'error', message: e?.message || 'No se pudo subir el archivo.' });
    } finally {
      setUploadingIdx(null);
    }
  };

  const inputCls =
    'w-full rounded-lg border border-gray-200 px-3 py-2 text-sm shadow-sm focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm">
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
          {/* Cabecera */}
          <div className="relative shrink-0 bg-gradient-to-r from-orange-600 to-[#111827] px-6 py-5 text-white">
            <button
              onClick={onClose}
              className="absolute right-4 top-4 rounded-full p-1 text-white/80 transition hover:bg-white/15 hover:text-white"
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
            <h2 className="flex items-center gap-2 text-xl font-bold sm:text-2xl">
              <StarIcon className="h-6 w-6" />
              Tienda online · Producto estrella
            </h2>
            <p className="text-sm opacity-80">
              Contenido extra para destacar el producto en la tienda. Todo es
              opcional: si lo dejas vacío, la ficha se ve igual que siempre.
            </p>
          </div>

          {/* Cuerpo */}
          <div className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-gray-100/70 p-5 sm:p-6">
            {/* Estrella + garantía */}
            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="mt-1 h-5 w-5 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                />
                <span>
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-gray-800">
                    <StarIcon className="h-4 w-4 text-orange-500" />
                    Marcar como producto estrella
                  </span>
                  <span className="text-xs text-gray-500">
                    Aparece en la sección <b>Productos estrella</b> de la tienda.
                  </span>
                </span>
              </label>

              <div className="mt-5">
                <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-gray-600">
                  <ShieldCheckIcon className="h-4 w-4 text-emerald-600" />
                  Garantía
                </label>
                <input
                  type="text"
                  value={warranty}
                  onChange={(e) => setWarranty(e.target.value)}
                  placeholder="Ej: 6 meses de garantía"
                  maxLength={120}
                  className={inputCls}
                />
                <p className="mt-1 text-[11px] text-gray-400">
                  Se muestra como insignia en la ficha del producto.
                </p>
              </div>
            </section>

            {/* Viñetas llamativas */}
            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center gap-2">
                <SparklesIcon className="h-5 w-5 text-orange-500" />
                <h3 className="text-base font-bold text-gray-800">
                  Puntos llamativos
                </h3>
                <span className="ml-auto rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-600">
                  {highlights.length}
                </span>
              </div>
              <p className="mb-3 text-xs text-gray-500">
                Beneficios cortos para enganchar (ideal para pauta en redes).
              </p>

              <div className="space-y-2">
                {highlights.map((h, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={h}
                      onChange={(e) =>
                        setHighlights((prev) =>
                          prev.map((v, i) => (i === idx ? e.target.value : v)),
                        )
                      }
                      placeholder="Ej: Hasta 2000 PSI de presión"
                      maxLength={160}
                      className={inputCls}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setHighlights((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="flex h-9 w-9 flex-none items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-4 border-t border-gray-100 pt-4">
                <Button
                  variant="add"
                  icon={PlusIcon}
                  onClick={() => setHighlights((prev) => [...prev, ''])}
                >
                  Agregar punto
                </Button>
              </div>
            </section>

            {/* Bloques de uso */}
            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center gap-2">
                <PhotoIcon className="h-5 w-5 text-gray-700" />
                <h3 className="text-base font-bold text-gray-800">
                  Cómo se usa (imágenes / videos)
                </h3>
                <span className="ml-auto rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-600">
                  {usage.length}
                </span>
              </div>
              <p className="mb-3 text-xs text-gray-500">
                Bloques que se muestran en la ficha para explicar el uso del
                producto. Cada bloque: una imagen o video + título y texto.
              </p>

              {!productId && (
                <div className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                  Guarda el producto primero para poder subir imágenes o videos de uso.
                </div>
              )}

              <div className="space-y-4">
                {usage.map((b, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-gray-200 bg-gray-50/80 p-4"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-600">
                          {idx + 1}
                        </span>
                        Bloque de uso
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setUsage((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-full text-gray-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                      {/* Vista previa + subir */}
                      <div className="sm:w-44 flex-none">
                        <div className="flex h-32 w-full items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-white">
                          {b.url ? (
                            b.type === 'video' ? (
                              <video
                                src={b.url}
                                muted
                                loop
                                autoPlay
                                playsInline
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={b.url}
                                alt={b.title || `Uso ${idx + 1}`}
                                className="h-full w-full object-cover"
                              />
                            )
                          ) : (
                            <PhotoIcon className="h-10 w-10 text-gray-300" />
                          )}
                        </div>
                        <input
                          ref={(el) => (fileRefs.current[idx] = el)}
                          type="file"
                          accept="image/*,video/*"
                          className="hidden"
                          onChange={(e) => {
                            handleUpload(idx, e.target.files);
                            e.target.value = '';
                          }}
                        />
                        <button
                          type="button"
                          disabled={uploadingIdx === idx || !productId}
                          onClick={() => fileRefs.current[idx]?.click()}
                          className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <ArrowUpTrayIcon className="h-4 w-4" />
                          {uploadingIdx === idx ? 'Subiendo…' : 'Subir archivo'}
                        </button>
                      </div>

                      {/* Título + texto */}
                      <div className="min-w-0 flex-1 space-y-2">
                        <input
                          type="text"
                          value={b.title}
                          onChange={(e) => setUsageAt(idx, { title: e.target.value })}
                          placeholder="Título (ej: Limpia fachadas y pisos)"
                          maxLength={120}
                          className={inputCls}
                        />
                        <textarea
                          value={b.text}
                          onChange={(e) => setUsageAt(idx, { text: e.target.value })}
                          placeholder="Explica brevemente este uso…"
                          maxLength={600}
                          rows={3}
                          className={inputCls}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 border-t border-gray-100 pt-4">
                <Button
                  variant="add"
                  icon={PlusIcon}
                  onClick={() =>
                    setUsage((prev) => [
                      ...prev,
                      { type: 'image', url: '', title: '', text: '' },
                    ])
                  }
                >
                  Agregar bloque de uso
                </Button>
              </div>
            </section>

            {/* Preguntas frecuentes (componente FAQ) */}
            {faqEnabled && (
              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center gap-2">
                  <QuestionMarkCircleIcon className="h-5 w-5 text-blue-600" />
                  <h3 className="text-base font-bold text-gray-800">
                    Preguntas frecuentes
                  </h3>
                  <span className="ml-auto rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-600">
                    {faq.length}
                  </span>
                </div>
                <p className="mb-3 text-xs text-gray-500">
                  Preguntas y respuestas del producto. Se muestran en la ficha y
                  ayudan a posicionar en Google (resultado de preguntas).
                </p>

                <div className="space-y-3">
                  {faq.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-gray-200 bg-gray-50/80 p-4"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-600">
                            {idx + 1}
                          </span>
                          Pregunta
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setFaq((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-full text-gray-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={item.q}
                        onChange={(e) =>
                          setFaq((prev) =>
                            prev.map((f, i) =>
                              i === idx ? { ...f, q: e.target.value } : f,
                            ),
                          )
                        }
                        placeholder="Ej: ¿Cuánto dura la batería?"
                        maxLength={200}
                        className={inputCls}
                      />
                      <textarea
                        value={item.a}
                        onChange={(e) =>
                          setFaq((prev) =>
                            prev.map((f, i) =>
                              i === idx ? { ...f, a: e.target.value } : f,
                            ),
                          )
                        }
                        placeholder="Respuesta…"
                        maxLength={1200}
                        rows={3}
                        className={`${inputCls} mt-2`}
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-4 border-t border-gray-100 pt-4">
                  <Button
                    variant="add"
                    icon={PlusIcon}
                    onClick={() => setFaq((prev) => [...prev, { q: '', a: '' }])}
                  >
                    Agregar pregunta
                  </Button>
                </div>
              </section>
            )}
          </div>

          {/* Pie */}
          <div className="flex shrink-0 items-center justify-end gap-3 border-t border-gray-100 bg-white p-4">
            <Button variant="secondary" onClick={onClose}>
              Cancelar
            </Button>
            <Button variant="primary" icon={CheckCircleIcon} onClick={save}>
              Guardar
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
