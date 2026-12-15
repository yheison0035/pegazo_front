'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  PlusIcon,
  MagnifyingGlassIcon,
  UserGroupIcon,
  PencilSquareIcon,
  TrashIcon,
  XMarkIcon,
  BuildingOffice2Icon,
} from '@heroicons/react/24/outline';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import Pagination from '@/components/dashboard/tables/segments/pagination';
import { useAuth } from '@/context/authContext';
import { useToast } from '@/context/toastContext';
import { useConfirm } from '@/context/confirmContext';
import { useDebounce } from '@/components/dashboard/tables/hooks/useDebounce';
import useLiveRefresh from '@/hooks/useLiveRefresh';
import {
  getPropertyOwners,
  createPropertyOwner,
  updatePropertyOwner,
  deletePropertyOwner,
} from '@/lib/api/routes/propertyOwners';
import { INMO_WRITE_ROLES, INMO_DELETE_ROLES } from '@/lib/inmobiliaria';

const EMPTY = {
  name: '',
  document: '',
  phone: '',
  email: '',
  address: '',
  notes: '',
};

// Modal de alta/edición de propietario.
function OwnerFormModal({ initial, onClose, onSaved }) {
  const { show } = useToast();
  const [form, setForm] = useState({ ...EMPTY, ...(initial || {}) });
  const [saving, setSaving] = useState(false);
  const isEdit = !!initial?.id;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async () => {
    if (!form.name.trim()) {
      show({ type: 'error', message: 'El nombre es obligatorio.' });
      return;
    }
    setSaving(true);
    try {
      const dto = {
        name: form.name.trim(),
        document: form.document?.trim() || undefined,
        phone: form.phone?.trim() || undefined,
        email: form.email?.trim() || undefined,
        address: form.address?.trim() || undefined,
        notes: form.notes?.trim() || undefined,
      };
      if (isEdit) await updatePropertyOwner(initial.id, dto);
      else await createPropertyOwner(dto);
      show({
        type: 'success',
        message: isEdit ? 'Propietario actualizado.' : 'Propietario creado.',
      });
      onSaved();
    } catch (err) {
      show({ type: 'error', message: err?.message || 'No se pudo guardar.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4"
      onClick={() => !saving && onClose()}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between bg-gradient-to-r from-indigo-600 to-[#111827] px-5 py-4 text-white">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
              <UserGroupIcon className="h-5 w-5" />
            </span>
            <p className="text-sm font-bold">
              {isEdit ? 'Editar propietario' : 'Nuevo propietario'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-white/80 hover:bg-white/10 hover:text-white"
            aria-label="Cerrar"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2">
          <Field label="Nombre *" className="sm:col-span-2">
            <input
              value={form.name}
              onChange={set('name')}
              autoFocus
              className="inp"
              placeholder="Nombre del propietario"
            />
          </Field>
          <Field label="Documento">
            <input value={form.document} onChange={set('document')} className="inp" />
          </Field>
          <Field label="Teléfono">
            <input value={form.phone} onChange={set('phone')} className="inp" />
          </Field>
          <Field label="Correo">
            <input
              type="email"
              value={form.email}
              onChange={set('email')}
              className="inp"
            />
          </Field>
          <Field label="Dirección">
            <input value={form.address} onChange={set('address')} className="inp" />
          </Field>
          <Field label="Notas" className="sm:col-span-2">
            <textarea
              value={form.notes}
              onChange={set('notes')}
              rows={2}
              className="inp resize-none"
            />
          </Field>
        </div>

        <div className="flex justify-end gap-2 border-t border-gray-100 px-5 py-4">
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={submit} loading={saving}>
            {isEdit ? 'Guardar cambios' : 'Crear propietario'}
          </Button>
        </div>
      </div>

      <style jsx>{`
        :global(.inp) {
          width: 100%;
          border-radius: 0.75rem;
          border: 1px solid rgb(229 231 235);
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
          color: rgb(31 41 55);
        }
        :global(.inp:focus) {
          outline: none;
          border-color: rgb(129 140 248);
          box-shadow: 0 0 0 1px rgb(129 140 248);
        }
      `}</style>
    </div>
  );
}

function Field({ label, className = '', children }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </span>
      {children}
    </label>
  );
}

export default function PropertyOwnersPage() {
  const { usuario } = useAuth();
  const role = usuario?.role;
  const canWrite = INMO_WRITE_ROLES.includes(role);
  const canDelete = INMO_DELETE_ROLES.includes(role);
  const { show } = useToast();
  const confirm = useConfirm();

  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // objeto | {} (nuevo) | null

  const debouncedSearch = useDebounce(search, 400);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getPropertyOwners({
        page,
        limit,
        name: debouncedSearch.trim() || undefined,
      });
      setItems(Array.isArray(res?.data) ? res.data : []);
      setMeta(res?.meta || null);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedSearch]);

  useEffect(() => {
    load();
  }, [load]);
  useLiveRefresh(load);

  const handleDelete = async (owner) => {
    const ok = await confirm({
      title: 'Eliminar propietario',
      message: `Se eliminará a "${owner.name}". Sus inmuebles quedarán sin propietario asignado. ¿Continuar?`,
      confirmText: 'Eliminar',
    });
    if (!ok) return;
    try {
      await deletePropertyOwner(owner.id);
      show({ type: 'success', message: 'Propietario eliminado.' });
      load();
    } catch (err) {
      show({ type: 'error', message: err?.message || 'No se pudo eliminar.' });
    }
  };

  return (
    <div className="w-full p-2 sm:p-4">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold text-gray-800">
            <UserGroupIcon className="h-7 w-7 text-orange-500" /> Propietarios
          </h1>
          <p className="text-sm text-gray-500">
            Dueños que entregan inmuebles para venta o arriendo.
          </p>
        </div>
        {canWrite && (
          <Button variant="primary" icon={PlusIcon} onClick={() => setEditing({})}>
            Nuevo propietario
          </Button>
        )}
      </div>

      {/* Buscador */}
      <div className="mb-3">
        <div className="relative max-w-sm">
          <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Buscar por nombre, documento o teléfono"
            className="w-full rounded-xl border border-gray-200 py-2 pl-9 pr-3 text-sm focus:border-orange-400 focus:outline-none focus:ring-1 focus:ring-orange-400"
          />
        </div>
      </div>

      <div className="relative rounded-2xl border border-gray-100 bg-white shadow-sm">
        <LoadingOverlay show={loading} text="Cargando propietarios..." />

        {!loading && items.length === 0 ? (
          <EmptyState
            icon={UserGroupIcon}
            title="Aún no hay propietarios"
            subtitle="Crea el primer propietario para asociarlo a tus inmuebles."
            action={
              canWrite ? (
                <Button
                  variant="primary"
                  icon={PlusIcon}
                  onClick={() => setEditing({})}
                >
                  Nuevo propietario
                </Button>
              ) : null
            }
          />
        ) : (
          <>
            {/* Tabla (escritorio) */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-left text-[11px] uppercase tracking-wide text-gray-400">
                    <th className="px-4 py-3 font-semibold">Nombre</th>
                    <th className="px-4 py-3 font-semibold">Documento</th>
                    <th className="px-4 py-3 font-semibold">Teléfono</th>
                    <th className="px-4 py-3 font-semibold">Correo</th>
                    <th className="px-4 py-3 text-center font-semibold">Inmuebles</th>
                    <th className="px-4 py-3 text-right font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((o) => (
                    <tr
                      key={o.id}
                      className="border-b border-gray-50 last:border-0 hover:bg-gray-50/60"
                    >
                      <td className="px-4 py-3 font-semibold text-gray-800">
                        {o.name}
                      </td>
                      <td className="px-4 py-3 text-gray-600">{o.document || '—'}</td>
                      <td className="px-4 py-3 text-gray-600">{o.phone || '—'}</td>
                      <td className="px-4 py-3 text-gray-600">{o.email || '—'}</td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                          <BuildingOffice2Icon className="h-3.5 w-3.5" />
                          {o._count?.properties ?? 0}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          {canWrite && (
                            <button
                              onClick={() => setEditing(o)}
                              className="rounded-lg bg-emerald-50 p-2 text-emerald-600 ring-1 ring-emerald-100 hover:bg-emerald-100"
                              aria-label="Editar"
                            >
                              <PencilSquareIcon className="h-[18px] w-[18px]" />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              onClick={() => handleDelete(o)}
                              className="rounded-lg bg-rose-50 p-2 text-rose-600 ring-1 ring-rose-100 hover:bg-rose-100"
                              aria-label="Eliminar"
                            >
                              <TrashIcon className="h-[18px] w-[18px]" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Tarjetas (móvil) */}
            <div className="divide-y divide-gray-50 md:hidden">
              {items.map((o) => (
                <div key={o.id} className="flex items-start justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-gray-800">{o.name}</p>
                    <p className="text-xs text-gray-500">
                      {[o.document, o.phone].filter(Boolean).join(' · ') || '—'}
                    </p>
                    {o.email && (
                      <p className="truncate text-xs text-gray-500">{o.email}</p>
                    )}
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                      <BuildingOffice2Icon className="h-3 w-3" />
                      {o._count?.properties ?? 0} inmueble(s)
                    </span>
                  </div>
                  <div className="flex flex-none gap-1">
                    {canWrite && (
                      <button
                        onClick={() => setEditing(o)}
                        className="rounded-lg bg-emerald-50 p-2 text-emerald-600 ring-1 ring-emerald-100"
                        aria-label="Editar"
                      >
                        <PencilSquareIcon className="h-[18px] w-[18px]" />
                      </button>
                    )}
                    {canDelete && (
                      <button
                        onClick={() => handleDelete(o)}
                        className="rounded-lg bg-rose-50 p-2 text-rose-600 ring-1 ring-rose-100"
                        aria-label="Eliminar"
                      >
                        <TrashIcon className="h-[18px] w-[18px]" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {meta && meta.totalPages > 1 && (
          <Pagination
            hideOnMobile
            page={meta.page}
            totalPages={meta.totalPages}
            limit={limit}
            setPage={setPage}
            setLimit={setLimit}
          />
        )}
      </div>

      {editing && (
        <OwnerFormModal
          initial={editing.id ? editing : null}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </div>
  );
}
