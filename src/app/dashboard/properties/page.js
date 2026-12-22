'use client';

import { useCallback, useEffect, useState } from 'react';
import useLiveRefresh from '@/hooks/useLiveRefresh';
import {
  PlusIcon,
  BuildingOffice2Icon,
  MapPinIcon,
  PencilSquareIcon,
  TrashIcon,
  MagnifyingGlassIcon,
} from '@heroicons/react/24/outline';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import Pagination from '@/components/dashboard/tables/segments/pagination';
import PropertyFormModal from '@/components/dashboard/properties/PropertyFormModal';
import { useAuth } from '@/context/authContext';
import { useToast } from '@/context/toastContext';
import { useConfirm } from '@/context/confirmContext';
import { formatCOP } from '@/lib/api/utils/utils';
import {
  getProperties,
  deleteProperty,
  setPropertyStatus,
} from '@/lib/api/routes/properties';
import { getPropertyOwners } from '@/lib/api/routes/propertyOwners';
import { getUsers } from '@/lib/api/routes/users';
import {
  PROPERTY_KINDS,
  PROPERTY_OPERATIONS,
  PROPERTY_STATUSES,
  PROPERTY_STATUS_STYLES,
  kindLabel,
  operationLabel,
  propertyStatusLabel,
  INMO_WRITE_ROLES,
  INMO_DELETE_ROLES,
} from '@/lib/inmobiliaria';

function PriceTag({ property }) {
  const { operation, salePrice, rentPrice } = property;
  const parts = [];
  if (operation !== 'ARRIENDO' && salePrice)
    parts.push(`${formatCOP(salePrice)}`);
  if (operation !== 'VENTA' && rentPrice)
    parts.push(`${formatCOP(rentPrice)}/mes`);
  return (
    <p className="text-base font-bold text-gray-900">
      {parts.length ? parts.join(' · ') : 'Precio a convenir'}
    </p>
  );
}

function PropertyCard({ property, canWrite, canDelete, onEdit, onStatus, onDelete }) {
  const img = property.images?.[0];
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:shadow-md">
      <div className="relative h-40 w-full bg-gray-100">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt={property.title} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-gray-300">
            <BuildingOffice2Icon className="h-10 w-10" />
          </div>
        )}
        <span
          className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
            PROPERTY_STATUS_STYLES[property.status] || ''
          }`}
        >
          {propertyStatusLabel(property.status)}
        </span>
        {property.featured && (
          <span className="absolute right-2 top-2 rounded-full bg-amber-500 px-2 py-0.5 text-[11px] font-semibold text-white">
            Destacado
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-indigo-600">
          <span>{kindLabel(property.kind)}</span>
          <span className="text-gray-300">·</span>
          <span className="text-gray-500">{operationLabel(property.operation)}</span>
          {property.code && (
            <span className="ml-auto font-mono text-[10px] text-gray-400">
              {property.code}
            </span>
          )}
        </div>

        <h3 className="line-clamp-2 text-sm font-bold text-gray-800">
          {property.title}
        </h3>

        <PriceTag property={property} />

        {(property.city || property.neighborhood) && (
          <p className="flex items-center gap-1 text-xs text-gray-500">
            <MapPinIcon className="h-3.5 w-3.5 flex-none" />
            <span className="truncate">
              {[property.neighborhood, property.city].filter(Boolean).join(', ')}
            </span>
          </p>
        )}

        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500">
          {property.bedrooms != null && <span>{property.bedrooms} alcobas</span>}
          {property.bathrooms != null && <span>{property.bathrooms} baños</span>}
          {property.area != null && <span>{property.area} m²</span>}
          {property.parkingSpots != null && <span>{property.parkingSpots} parq.</span>}
        </div>

        {property.owner?.name && (
          <p className="truncate text-[11px] text-gray-400">
            Propietario: {property.owner.name}
          </p>
        )}

        {canWrite && (
          <div className="mt-auto flex items-center gap-2 pt-2">
            <select
              value={property.status}
              onChange={(e) => onStatus(property, e.target.value)}
              className="flex-1 rounded-lg border border-gray-200 px-2 py-1 text-xs text-gray-700 focus:border-indigo-400 focus:outline-none"
              aria-label="Cambiar estado"
            >
              {PROPERTY_STATUSES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <button
              onClick={() => onEdit(property)}
              className="rounded-lg border border-gray-200 p-1.5 text-gray-500 hover:bg-gray-50 hover:text-indigo-600"
              aria-label="Editar"
            >
              <PencilSquareIcon className="h-4 w-4" />
            </button>
            {canDelete && (
              <button
                onClick={() => onDelete(property)}
                className="rounded-lg border border-rose-200 p-1.5 text-rose-500 hover:bg-rose-50"
                aria-label="Eliminar"
              >
                <TrashIcon className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function PropertiesPage() {
  const auth = useAuth();
  const role = auth?.usuario?.role;
  const { show } = useToast();
  const confirm = useConfirm();

  const canWrite = INMO_WRITE_ROLES.includes(role);
  const canDelete = INMO_DELETE_ROLES.includes(role);

  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [owners, setOwners] = useState([]);
  const [agents, setAgents] = useState([]);

  const [filters, setFilters] = useState({
    q: '',
    kind: '',
    operation: '',
    status: '',
  });
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getProperties({ page, limit: 12, ...filters });
      setItems(res?.data || []);
      setMeta(res?.meta || null);
    } catch (err) {
      show({ type: 'error', message: err?.message || 'No se pudieron cargar los inmuebles.' });
    } finally {
      setLoading(false);
    }
  }, [page, filters, show]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);
  // Tiempo real por SSE: el backend avisa al crear/editar/borrar una propiedad.
  useLiveRefresh(fetchData);

  useEffect(() => {
    // Listas para los selectores del formulario.
    (async () => {
      try {
        const o = await getPropertyOwners({ all: true });
        setOwners(o?.data || []);
      } catch {
        /* sin bloquear */
      }
      try {
        const u = await getUsers({ all: true });
        setAgents((u?.data || u || []).filter((x) => x && x.id && x.name));
      } catch {
        /* sin bloquear */
      }
    })();
  }, []);

  const applySearch = () => {
    setPage(1);
    setFilters((f) => ({ ...f, q: search.trim() }));
  };

  const changeFilter = (k, v) => {
    setPage(1);
    setFilters((f) => ({ ...f, [k]: v }));
  };

  const onStatus = async (property, status) => {
    try {
      await setPropertyStatus(property.id, status);
      setItems((prev) =>
        prev.map((p) => (p.id === property.id ? { ...p, status } : p)),
      );
      show({ type: 'success', message: `Estado: ${propertyStatusLabel(status)}.` });
    } catch (err) {
      show({ type: 'error', message: err?.message || 'No se pudo cambiar el estado.' });
    }
  };

  const onDelete = async (property) => {
    const ok = await confirm({
      title: 'Eliminar inmueble',
      message: `¿Eliminar "${property.title}"? Esta acción no se puede deshacer.`,
      confirmText: 'Eliminar',
    });
    if (!ok) return;
    try {
      await deleteProperty(property.id);
      show({ type: 'success', message: 'Inmueble eliminado.' });
      fetchData();
    } catch (err) {
      show({ type: 'error', message: err?.message || 'No se pudo eliminar.' });
    }
  };

  return (
    <div className="relative space-y-4 p-4 sm:p-6">
      <LoadingOverlay show={loading} text="Cargando inmuebles..." />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-gray-800">
            <BuildingOffice2Icon className="h-6 w-6 text-indigo-600" />
            Inmuebles
          </h1>
          <p className="text-sm text-gray-500">
            Catálogo de inmuebles en venta y arriendo.
          </p>
        </div>
        {canWrite && (
          <Button
            variant="add"
            icon={PlusIcon}
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            Nuevo inmueble
          </Button>
        )}
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm">
        <div className="relative flex-1 min-w-[200px]">
          <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && applySearch()}
            onBlur={applySearch}
            placeholder="Buscar por título, código o dirección"
            className="w-full rounded-lg border border-gray-200 py-2 pl-9 pr-3 text-sm focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
          />
        </div>
        <select
          value={filters.kind}
          onChange={(e) => changeFilter('kind', e.target.value)}
          className="rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none"
        >
          <option value="">Todo tipo</option>
          {PROPERTY_KINDS.map((k) => (
            <option key={k.id} value={k.id}>
              {k.name}
            </option>
          ))}
        </select>
        <select
          value={filters.operation}
          onChange={(e) => changeFilter('operation', e.target.value)}
          className="rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none"
        >
          <option value="">Venta y arriendo</option>
          {PROPERTY_OPERATIONS.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </select>
        <select
          value={filters.status}
          onChange={(e) => changeFilter('status', e.target.value)}
          className="rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none"
        >
          <option value="">Todo estado</option>
          {PROPERTY_STATUSES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* Grid */}
      {!loading && items.length === 0 ? (
        <EmptyState
          icon={BuildingOffice2Icon}
          title="No hay inmuebles"
          subtitle={canWrite ? 'Crea tu primer inmueble con el botón de arriba.' : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((p) => (
            <PropertyCard
              key={p.id}
              property={p}
              canWrite={canWrite}
              canDelete={canDelete}
              onEdit={(prop) => {
                setEditing(prop);
                setModalOpen(true);
              }}
              onStatus={onStatus}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}

      {meta && meta.totalPages > 1 && (
        <Pagination page={meta.page} totalPages={meta.totalPages} setPage={setPage} />
      )}

      <PropertyFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={fetchData}
        property={editing}
        owners={owners}
        agents={agents}
      />
    </div>
  );
}
