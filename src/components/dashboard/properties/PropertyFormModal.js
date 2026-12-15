'use client';

import { useEffect, useState } from 'react';
import {
  XMarkIcon,
  PhotoIcon,
  TrashIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline';
import Button from '@/components/ui/Button';
import { useToast } from '@/context/toastContext';
import { uploadImage } from '@/lib/api/routes/media';
import { createProperty, updateProperty } from '@/lib/api/routes/properties';
import {
  PROPERTY_KINDS,
  PROPERTY_OPERATIONS,
  PROPERTY_STATUSES,
} from '@/lib/inmobiliaria';

const num = (v) => (v === '' || v === null || v === undefined ? undefined : Number(v));

const EMPTY = {
  title: '',
  code: '',
  kind: 'APARTAMENTO',
  operation: 'VENTA',
  status: 'DISPONIBLE',
  salePrice: '',
  rentPrice: '',
  adminFee: '',
  area: '',
  landArea: '',
  bedrooms: '',
  bathrooms: '',
  parkingSpots: '',
  stratum: '',
  floor: '',
  yearBuilt: '',
  city: '',
  neighborhood: '',
  address: '',
  description: '',
  amenitiesText: '',
  ownerId: '',
  agentId: '',
  featured: false,
};

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </span>
      {children}
    </label>
  );
}

const inputCls =
  'w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-800 focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-400';

export default function PropertyFormModal({
  open,
  onClose,
  onSaved,
  property = null,
  owners = [],
  agents = [],
}) {
  const { show } = useToast();
  const [form, setForm] = useState(EMPTY);
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (property) {
      setForm({
        title: property.title || '',
        code: property.code || '',
        kind: property.kind || 'APARTAMENTO',
        operation: property.operation || 'VENTA',
        status: property.status || 'DISPONIBLE',
        salePrice: property.salePrice ?? '',
        rentPrice: property.rentPrice ?? '',
        adminFee: property.adminFee ?? '',
        area: property.area ?? '',
        landArea: property.landArea ?? '',
        bedrooms: property.bedrooms ?? '',
        bathrooms: property.bathrooms ?? '',
        parkingSpots: property.parkingSpots ?? '',
        stratum: property.stratum ?? '',
        floor: property.floor ?? '',
        yearBuilt: property.yearBuilt ?? '',
        city: property.city || '',
        neighborhood: property.neighborhood || '',
        address: property.address || '',
        description: property.description || '',
        amenitiesText: (property.amenities || []).join(', '),
        ownerId: property.ownerId ?? '',
        agentId: property.agentId ?? '',
        featured: !!property.featured,
      });
      setImages(property.images || []);
    } else {
      setForm(EMPTY);
      setImages([]);
    }
  }, [open, property]);

  if (!open) return null;

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const onPickImages = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      for (const file of files) {
        const res = await uploadImage(file);
        const url = res?.data?.url || res?.url;
        if (url) setImages((prev) => [...prev, url]);
      }
    } catch (err) {
      show({ type: 'error', message: err?.message || 'No se pudo subir la imagen.' });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const removeImage = (url) =>
    setImages((prev) => prev.filter((u) => u !== url));

  const submit = async () => {
    if (!form.title.trim()) {
      show({ type: 'error', message: 'El título del inmueble es obligatorio.' });
      return;
    }
    const dto = {
      title: form.title.trim(),
      code: form.code.trim() || undefined,
      kind: form.kind,
      operation: form.operation,
      status: form.status,
      salePrice: num(form.salePrice),
      rentPrice: num(form.rentPrice),
      adminFee: num(form.adminFee),
      area: num(form.area),
      landArea: num(form.landArea),
      bedrooms: num(form.bedrooms),
      bathrooms: num(form.bathrooms),
      parkingSpots: num(form.parkingSpots),
      stratum: num(form.stratum),
      floor: num(form.floor),
      yearBuilt: num(form.yearBuilt),
      city: form.city.trim() || undefined,
      neighborhood: form.neighborhood.trim() || undefined,
      address: form.address.trim() || undefined,
      description: form.description.trim() || undefined,
      amenities: form.amenitiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      images,
      featured: form.featured,
      ownerId: form.ownerId ? Number(form.ownerId) : undefined,
      agentId: form.agentId ? Number(form.agentId) : undefined,
    };
    setSaving(true);
    try {
      if (property) await updateProperty(property.id, dto);
      else await createProperty(dto);
      show({
        type: 'success',
        message: property ? 'Inmueble actualizado.' : 'Inmueble creado.',
      });
      onSaved?.();
      onClose?.();
    } catch (err) {
      show({ type: 'error', message: err?.message || 'No se pudo guardar.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-black/50 p-4"
      onClick={() => !saving && onClose?.()}
    >
      <div
        className="my-6 w-full max-w-3xl rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Encabezado */}
        <div className="flex items-center justify-between rounded-t-2xl bg-gradient-to-r from-indigo-600 to-[#111827] px-5 py-4">
          <h2 className="text-base font-bold text-white">
            {property ? 'Editar inmueble' : 'Nuevo inmueble'}
          </h2>
          <button
            onClick={() => !saving && onClose?.()}
            className="rounded-lg p-1 text-white/80 hover:bg-white/15 hover:text-white"
            aria-label="Cerrar"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[75vh] space-y-5 overflow-y-auto p-5">
          {/* Básico */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Título *">
                <input
                  className={inputCls}
                  value={form.title}
                  onChange={(e) => set('title', e.target.value)}
                  placeholder="Ej: Apartamento en El Poblado, 3 alcobas"
                />
              </Field>
            </div>
            <Field label="Código / referencia">
              <input
                className={inputCls}
                value={form.code}
                onChange={(e) => set('code', e.target.value)}
              />
            </Field>
            <Field label="Tipo">
              <select
                className={inputCls}
                value={form.kind}
                onChange={(e) => set('kind', e.target.value)}
              >
                {PROPERTY_KINDS.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Operación">
              <select
                className={inputCls}
                value={form.operation}
                onChange={(e) => set('operation', e.target.value)}
              >
                {PROPERTY_OPERATIONS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Estado">
              <select
                className={inputCls}
                value={form.status}
                onChange={(e) => set('status', e.target.value)}
              >
                {PROPERTY_STATUSES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          {/* Precios */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Field label="Precio de venta (COP)">
              <input
                type="number"
                className={inputCls}
                value={form.salePrice}
                onChange={(e) => set('salePrice', e.target.value)}
              />
            </Field>
            <Field label="Canon de arriendo (COP)">
              <input
                type="number"
                className={inputCls}
                value={form.rentPrice}
                onChange={(e) => set('rentPrice', e.target.value)}
              />
            </Field>
            <Field label="Administración (COP)">
              <input
                type="number"
                className={inputCls}
                value={form.adminFee}
                onChange={(e) => set('adminFee', e.target.value)}
              />
            </Field>
          </div>

          {/* Características */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field label="Área const. (m²)">
              <input type="number" className={inputCls} value={form.area} onChange={(e) => set('area', e.target.value)} />
            </Field>
            <Field label="Área lote (m²)">
              <input type="number" className={inputCls} value={form.landArea} onChange={(e) => set('landArea', e.target.value)} />
            </Field>
            <Field label="Alcobas">
              <input type="number" className={inputCls} value={form.bedrooms} onChange={(e) => set('bedrooms', e.target.value)} />
            </Field>
            <Field label="Baños">
              <input type="number" className={inputCls} value={form.bathrooms} onChange={(e) => set('bathrooms', e.target.value)} />
            </Field>
            <Field label="Parqueaderos">
              <input type="number" className={inputCls} value={form.parkingSpots} onChange={(e) => set('parkingSpots', e.target.value)} />
            </Field>
            <Field label="Estrato">
              <input type="number" className={inputCls} value={form.stratum} onChange={(e) => set('stratum', e.target.value)} />
            </Field>
            <Field label="Piso">
              <input type="number" className={inputCls} value={form.floor} onChange={(e) => set('floor', e.target.value)} />
            </Field>
            <Field label="Año construcción">
              <input type="number" className={inputCls} value={form.yearBuilt} onChange={(e) => set('yearBuilt', e.target.value)} />
            </Field>
          </div>

          {/* Ubicación */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Field label="Ciudad">
              <input className={inputCls} value={form.city} onChange={(e) => set('city', e.target.value)} />
            </Field>
            <Field label="Barrio / zona">
              <input className={inputCls} value={form.neighborhood} onChange={(e) => set('neighborhood', e.target.value)} />
            </Field>
            <Field label="Dirección">
              <input className={inputCls} value={form.address} onChange={(e) => set('address', e.target.value)} />
            </Field>
          </div>

          {/* Propietario / Asesor */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Propietario">
              <select
                className={inputCls}
                value={form.ownerId}
                onChange={(e) => set('ownerId', e.target.value)}
              >
                <option value="">— Sin propietario —</option>
                {owners.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Asesor responsable">
              <select
                className={inputCls}
                value={form.agentId}
                onChange={(e) => set('agentId', e.target.value)}
              >
                <option value="">— Sin asesor —</option>
                {agents.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          {/* Amenidades + descripción */}
          <Field label="Amenidades (separadas por coma)">
            <input
              className={inputCls}
              value={form.amenitiesText}
              onChange={(e) => set('amenitiesText', e.target.value)}
              placeholder="Piscina, Gimnasio, Portería 24h, Ascensor"
            />
          </Field>
          <Field label="Descripción">
            <textarea
              className={`${inputCls} min-h-[80px]`}
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
            />
          </Field>

          {/* Fotos */}
          <div>
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-gray-500">
              Fotos
            </span>
            <div className="flex flex-wrap gap-2">
              {images.map((url) => (
                <div key={url} className="group relative h-20 w-24 overflow-hidden rounded-lg border border-gray-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt="Foto del inmueble" className="h-full w-full object-cover" />
                  <button
                    onClick={() => removeImage(url)}
                    className="absolute right-1 top-1 rounded-md bg-black/60 p-1 text-white opacity-0 transition group-hover:opacity-100"
                    aria-label="Quitar foto"
                  >
                    <TrashIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              <label className="flex h-20 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-gray-300 text-gray-400 hover:border-indigo-400 hover:text-indigo-500">
                {uploading ? (
                  <ArrowPathIcon className="h-5 w-5 animate-spin" />
                ) : (
                  <PhotoIcon className="h-5 w-5" />
                )}
                <span className="text-[10px]">{uploading ? 'Subiendo…' : 'Agregar'}</span>
                <input type="file" accept="image/*" multiple hidden onChange={onPickImages} disabled={uploading} />
              </label>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => set('featured', e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            Destacar este inmueble (aparece primero en el catálogo)
          </label>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 border-t border-gray-100 px-5 py-4">
          <Button variant="secondary" onClick={() => !saving && onClose?.()}>
            Cancelar
          </Button>
          <Button onClick={submit} loading={saving} disabled={saving || uploading}>
            {property ? 'Guardar cambios' : 'Crear inmueble'}
          </Button>
        </div>
      </div>
    </div>
  );
}
