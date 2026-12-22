'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import useLiveRefresh from '@/hooks/useLiveRefresh';
import {
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  ArrowLeftIcon,
  PhotoIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import RoleGuard from '@/auth/roleGuard';
import { Roles } from '@/config/roles';
import { useToast } from '@/context/toastContext';
import { useConfirm } from '@/context/confirmContext';
import { formatDateOnly } from '@/lib/api/utils/utils';
import { formatImageFile } from '@/lib/imaging/formatImage';
import { uploadImage } from '@/lib/api/routes/media';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import RichTextEditor from '@/components/dashboard/form/RichTextEditor';
import {
  getBlogPosts,
  getBlogPost,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
} from '@/lib/api/routes/blog';

const ALLOWED = [Roles.SUPER_ADMIN, Roles.ADMIN];

const inputClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-orange-500';

function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-gray-700">
        {label}
      </span>
      {children}
      {hint && <span className="mt-1 block text-xs text-gray-400">{hint}</span>}
    </label>
  );
}

function StatusPill({ status }) {
  const published = status === 'PUBLICADO';
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${
        published
          ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
          : 'bg-gray-50 text-gray-600 ring-gray-500/20'
      }`}
    >
      {published ? 'Publicado' : 'Borrador'}
    </span>
  );
}

// Subidor de portada: sube a Cloudinary vía /users/image-upload y guarda la URL.
function CoverUploader({ value, onChange }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    if (!file.type.startsWith('image/')) {
      setError('El archivo debe ser una imagen.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('La imagen no puede superar los 5 MB.');
      return;
    }
    setUploading(true);
    try {
      const optimized = await formatImageFile(file, 'default');
      const res = await uploadImage(optimized);
      const url = res?.data?.url;
      if (!url) throw new Error('No se recibió la URL de la imagen.');
      onChange(url);
    } catch (err) {
      setError(err.message || 'No se pudo subir la imagen.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div>
      <div className="flex items-start gap-4">
        <div className="relative h-28 w-44 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt="Portada"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-gray-300">
              <PhotoIcon className="h-8 w-8" />
            </div>
          )}
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="absolute right-1 top-1 rounded-full bg-white/90 p-0.5 text-gray-600 shadow hover:text-red-600"
              title="Quitar portada"
            >
              <XMarkIcon className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => inputRef.current?.click()}
            loading={uploading}
          >
            {value ? 'Cambiar portada' : 'Subir portada'}
          </Button>
          <input
            type="text"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="o pega una URL de imagen"
            className={inputClass}
          />
        </div>
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

const EMPTY = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  coverImage: '',
  status: 'BORRADOR',
  metaTitle: '',
  metaDescription: '',
};

// Editor de un artículo (crear o editar).
function PostEditor({ postId, onBack, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(!!postId);
  const [saving, setSaving] = useState(false);

  const set = (key) => (value) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  useEffect(() => {
    let active = true;
    if (!postId) return;
    (async () => {
      setLoading(true);
      try {
        const res = await getBlogPost(postId);
        const p = res?.data;
        if (active && p) {
          setForm({
            title: p.title || '',
            slug: p.slug || '',
            excerpt: p.excerpt || '',
            content: p.content || '',
            coverImage: p.coverImage || '',
            status: p.status || 'BORRADOR',
            metaTitle: p.metaTitle || '',
            metaDescription: p.metaDescription || '',
          });
        }
      } catch (err) {
        toast.show({
          type: 'error',
          message: err.message || 'No se pudo cargar el artículo.',
        });
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [postId, toast]);

  const save = async (status) => {
    if (!form.title.trim()) {
      toast.show({ type: 'error', message: 'El título es obligatorio.' });
      return;
    }
    setSaving(true);
    try {
      const dto = {
        title: form.title.trim(),
        slug: form.slug.trim() || undefined,
        excerpt: form.excerpt.trim(),
        content: form.content,
        coverImage: form.coverImage.trim(),
        metaTitle: form.metaTitle.trim(),
        metaDescription: form.metaDescription.trim(),
        status: status || form.status,
      };
      if (postId) await updateBlogPost(postId, dto);
      else await createBlogPost(dto);
      toast.show({
        type: 'success',
        message:
          dto.status === 'PUBLICADO'
            ? 'Artículo publicado.'
            : 'Borrador guardado.',
      });
      onSaved();
    } catch (err) {
      toast.show({
        type: 'error',
        message: err.message || 'No se pudo guardar el artículo.',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingOverlay />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800"
        >
          <ArrowLeftIcon className="h-4 w-4" /> Volver
        </button>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => save('BORRADOR')}
            loading={saving}
          >
            Guardar borrador
          </Button>
          <Button variant="primary" onClick={() => save('PUBLICADO')} loading={saving}>
            Publicar
          </Button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Columna principal: contenido */}
        <div className="space-y-5 lg:col-span-2">
          <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <div className="grid gap-4">
              <Field label="Título">
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => {
                    set('title')(e.target.value);
                  }}
                  placeholder="Ej.: Cómo elegir el cuadro perfecto para tu sala"
                  className={inputClass}
                />
              </Field>
              <Field
                label="Resumen"
                hint="Texto corto que aparece en las tarjetas y listados del blog."
              >
                <textarea
                  rows={2}
                  value={form.excerpt}
                  onChange={(e) => set('excerpt')(e.target.value)}
                  className={inputClass}
                />
              </Field>
              <Field label="Contenido">
                <RichTextEditor
                  value={form.content}
                  onChange={(html) => set('content')(html)}
                  placeholder="Escribe el artículo…"
                  minHeight={280}
                />
              </Field>
            </div>
          </section>
        </div>

        {/* Columna lateral: portada, publicación y SEO */}
        <div className="space-y-5">
          <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-base font-semibold text-gray-800">
              Portada
            </h2>
            <CoverUploader
              value={form.coverImage}
              onChange={set('coverImage')}
            />
          </section>

          <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-base font-semibold text-gray-800">
              Dirección del artículo
            </h2>
            <Field
              label="Slug (URL)"
              hint="Se genera del título. Cámbialo solo si lo necesitas."
            >
              <input
                type="text"
                value={form.slug}
                onChange={(e) => set('slug')(e.target.value)}
                placeholder="se-genera-del-titulo"
                className={inputClass}
              />
            </Field>
          </section>

          <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-1 text-base font-semibold text-gray-800">SEO</h2>
            <p className="mb-3 text-xs text-gray-500">
              Opcional. Si lo dejas vacío, la tienda usa el título y el resumen.
            </p>
            <div className="grid gap-4">
              <Field label="Meta título" hint="Recomendado: hasta 60 caracteres.">
                <input
                  type="text"
                  value={form.metaTitle}
                  onChange={(e) => set('metaTitle')(e.target.value)}
                  maxLength={70}
                  className={inputClass}
                />
              </Field>
              <Field
                label="Meta descripción"
                hint="Recomendado: hasta 160 caracteres."
              >
                <textarea
                  rows={3}
                  value={form.metaDescription}
                  onChange={(e) => set('metaDescription')(e.target.value)}
                  maxLength={320}
                  className={inputClass}
                />
              </Field>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function BlogPageInner() {
  const toast = useToast();
  const confirm = useConfirm();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // { id } | { new: true } | null

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getBlogPosts();
      setPosts(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      toast.show({
        type: 'error',
        message: err.message || 'No se pudieron cargar los artículos.',
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);
  // Tiempo real por SSE: el backend avisa al crear/editar/borrar una entrada.
  useLiveRefresh(load);

  const handleDelete = async (post) => {
    const ok = await confirm({
      title: 'Eliminar artículo',
      message: `¿Seguro que quieres eliminar "${post.title}"? Esta acción no se puede deshacer.`,
      confirmText: 'Eliminar',
      tone: 'danger',
    });
    if (!ok) return;
    try {
      await deleteBlogPost(post.id);
      toast.show({ type: 'success', message: 'Artículo eliminado.' });
      load();
    } catch (err) {
      toast.show({
        type: 'error',
        message: err.message || 'No se pudo eliminar el artículo.',
      });
    }
  };

  if (editing) {
    return (
      <div className="mx-auto max-w-6xl p-4 sm:p-6">
        <PostEditor
          postId={editing.id || null}
          onBack={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl p-4 sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Blog</h1>
          <p className="mt-1 text-sm text-gray-500">
            Escribe y publica artículos en tu tienda. Para que se vean, activa el
            blog en Tienda online → opciones.
          </p>
        </div>
        <Button
          variant="add"
          icon={PlusIcon}
          onClick={() => setEditing({ new: true })}
        >
          Nuevo artículo
        </Button>
      </div>

      {loading ? (
        <LoadingOverlay />
      ) : posts.length === 0 ? (
        <EmptyState
          title="Aún no tienes artículos"
          subtitle="Crea tu primer artículo para empezar a nutrir tu blog."
        />
      ) : (
        <>
        <div className="hidden overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm md:block">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3 font-medium">Artículo</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 font-medium">Actualizado</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {posts.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-16 shrink-0 overflow-hidden rounded border border-gray-200 bg-gray-50">
                        {p.coverImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={p.coverImage}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-gray-300">
                            <PhotoIcon className="h-5 w-5" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-gray-800">
                          {p.title}
                        </p>
                        <p className="truncate text-xs text-gray-400">
                          /{p.slug}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <StatusPill status={p.status} />
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {formatDateOnly(p.updatedAt)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditing({ id: p.id })}
                        className="rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                        title="Editar"
                      >
                        <PencilSquareIcon className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p)}
                        className="rounded p-1.5 text-gray-500 hover:bg-red-50 hover:text-red-600"
                        title="Eliminar"
                      >
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Tarjetas (móvil) */}
        <div className="divide-y divide-gray-100 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm md:hidden">
          {posts.map((p) => (
            <div key={p.id} className="flex items-start gap-3 px-4 py-4">
              <div className="h-10 w-16 shrink-0 overflow-hidden rounded border border-gray-200 bg-gray-50">
                {p.coverImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.coverImage}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-gray-300">
                    <PhotoIcon className="h-5 w-5" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-gray-800">{p.title}</p>
                <p className="truncate text-xs text-gray-400">/{p.slug}</p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <StatusPill status={p.status} />
                  <span className="text-xs text-gray-400">
                    {formatDateOnly(p.updatedAt)}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setEditing({ id: p.id })}
                  className="rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                  title="Editar"
                >
                  <PencilSquareIcon className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(p)}
                  className="rounded p-1.5 text-gray-500 hover:bg-red-50 hover:text-red-600"
                  title="Eliminar"
                >
                  <TrashIcon className="h-5 w-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
        </>
      )}
    </div>
  );
}

export default function BlogPage() {
  return (
    <RoleGuard allowedRoles={ALLOWED}>
      <BlogPageInner />
    </RoleGuard>
  );
}
