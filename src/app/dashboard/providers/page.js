'use client';

import { useState, useEffect, useCallback } from 'react';
import useLiveRefresh from "@/hooks/useLiveRefresh";
import { useAuth } from '@/context/authContext';
import useProviders from '@/lib/api/hooks/useProviders';
import Table from '@/components/dashboard/tables/table';
import Pagination from '@/components/dashboard/tables/segments/pagination';
import Header from '@/components/dashboard/customers/header';
import AlertModal from '@/components/dashboard/modals/alertModal';
import ViewModal from '../../viewModal';
import ConfirmDeleteModal from '@/components/dashboard/tables/segments/confirmDeleteModal';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import {
  getHeaderTableProviders,
  viewModalConfig,
} from '@/lib/api/utils/providers.config';
import useColumnFilters from '@/components/dashboard/tables/hooks/useColumnFilters';
import { useDebounce } from '@/components/dashboard/tables/hooks/useDebounce';
import usePermissions from '@/hooks/usePermissions';

export default function Providers() {
  const auth = useAuth();
  const usuario = auth?.usuario;
  const { getProviders, deleteProvider, loading } = useProviders();

  const [providers, setProviders] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [selectedProvider, setSelectedProvider] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [alert, setAlert] = useState({});

  const { filters, handleFilterChange } = useColumnFilters({
    name: '',
    contactName: '',
    productType: '',
    address: '',
    city: '',
    phone: '',
    status: '',
  });

  const debouncedFilters = useDebounce(filters, 400);

  const fetchProviders = useCallback(async () => {
    const res = await getProviders({
      page,
      limit,
      ...debouncedFilters,
    });

    setProviders(res.data);
    setMeta(res.meta);
  }, [getProviders, page, limit, debouncedFilters]);

  useEffect(() => {
    fetchProviders();
  }, [fetchProviders]);

  // Datos en vivo: refresca al volver a la pestana/foco y cada 20s.
  useLiveRefresh(fetchProviders);

  const handleDeleteClick = (id, name) => {
    setDeleteTarget({ id, name, type: 'este proveedor' });
    setShowDeleteModal(true);
  };

  // Si el backend rechaza el borrado (p. ej. registro con ventas asociadas),
  // se cierra la confirmación y se avisa el motivo; antes la promesa quedaba
  // sin capturar y el usuario no veía nada.
  const confirmDelete = async () => {
    // Evita doble envio: el loading del hook es compartido y un refresco en
    // segundo plano (useLiveRefresh cada 20s) puede reactivarlo a mitad del
    // borrado. Un estado propio solo refleja esta operacion.
    if (deleting) return;
    setDeleting(true);
    try {
      await deleteProvider(deleteTarget.id);
      setShowDeleteModal(false);
      setDeleteTarget(null);
      fetchProviders();
    } catch (err) {
      setShowDeleteModal(false);
      setDeleteTarget(null);
      setAlert({ type: 'error', message: err?.message || 'No se pudo eliminar.' });
    } finally {
      setDeleting(false);
    }
  };

  const { can } = usePermissions();

  return (
    <div className="w-full p-2 sm:p-4">
      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-semibold">Listado de Proveedores</h1>
        {can('providers', 'create') && (
          <Header type="proveedor" typeUrl="providers" />
        )}
      </div>

      <div className="bg-white rounded-lg shadow relative">
        <LoadingOverlay show={loading} text="Cargando proveedores..." />

        <Table
          header={getHeaderTableProviders()}
          info={providers}
          view="providers"
          rol={usuario?.role}
          meta={meta}
          limit={limit}
          setPage={setPage}
          setLimit={setLimit}
          loading={loading}
          filters={filters}
          handleFilterChange={handleFilterChange}
          setSelected={setSelectedProvider}
          handleDeleteClick={handleDeleteClick}
        />

        {meta && (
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

      {selectedProvider && (
        <ViewModal
          data={selectedProvider}
          type="provider"
          onClose={() => setSelectedProvider(null)}
          viewModalConfig={viewModalConfig}
        />
      )}

      {showDeleteModal && (
        <ConfirmDeleteModal
          show={showDeleteModal}
          setShow={setShowDeleteModal}
          type={deleteTarget?.type}
          name={deleteTarget?.name}
          onConfirm={confirmDelete}
          loading={deleting}
        />
      )}

      <AlertModal
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({})}
      />
    </div>
  );
}
