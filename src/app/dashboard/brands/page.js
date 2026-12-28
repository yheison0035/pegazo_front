'use client';

import { useCallback, useEffect, useState } from 'react';
import useLiveRefresh from "@/hooks/useLiveRefresh";
import { PlusIcon } from '@heroicons/react/24/outline';
import ViewModal from '../../viewModal';
import Table from '@/components/dashboard/tables/table';
import Pagination from '@/components/dashboard/tables/segments/pagination';
import Link from 'next/link';
import RoleGuard from '@/auth/roleGuard';
import { useAuth } from '@/context/authContext';
import { Roles, ALL_EXCEPT_BARBER } from '@/config/roles';
import useBrands from '@/lib/api/hooks/useBrands';
import { useLocalScope } from '@/context/localScopeContext';
import {
  getHeaderTableBrands,
  viewModalConfig,
} from '@/lib/api/utils/brands.config';
import ConfirmDeleteModal from '@/components/dashboard/tables/segments/confirmDeleteModal';
import AlertModal from '@/components/dashboard/modals/alertModal';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import useColumnFilters from '@/components/dashboard/tables/hooks/useColumnFilters';
import { useDebounce } from '@/components/dashboard/tables/hooks/useDebounce';
import usePermissions from '@/hooks/usePermissions';
import Header from '@/components/dashboard/customers/header';

export default function Brands() {
  const auth = useAuth();
  const usuario = auth?.usuario;
  const { getBrands, deleteBrand, loading } = useBrands();
  const { activeLocal } = useLocalScope();

  const [brands, setBrands] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [selectedBrand, setSelectedBrand] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [alert, setAlert] = useState({});

  const { filters, handleFilterChange } = useColumnFilters({
    name: '',
    description: '',
    status: '',
    localId: '',
  });

  const debouncedFilters = useDebounce(filters, 400);

  const fetchBrands = useCallback(async () => {
    const res = await getBrands({
      page,
      limit,
      ...debouncedFilters,
      ...(activeLocal ? { localId: activeLocal } : {}),
    });

    setBrands(res.data);
    setMeta(res.meta);
  }, [getBrands, page, limit, debouncedFilters, activeLocal]);

  useEffect(() => {
    fetchBrands();
  }, [fetchBrands]);

  // Datos en vivo: refresca al volver a la pestana/foco y cada 20s.
  useLiveRefresh(fetchBrands);

  const handleDeleteClick = (id, name) => {
    setDeleteTarget({ id, name, type: 'esta marca' });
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
      await deleteBrand(deleteTarget.id);
      setShowDeleteModal(false);
      setDeleteTarget(null);
      fetchBrands();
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
    <RoleGuard allowedRoles={ALL_EXCEPT_BARBER}>
      <div className="w-full p-2 sm:p-4">
        <div className="flex flex-col md:flex-row justify-between mb-4 gap-4">
          <h1 className="text-2xl font-semibold">Listado de Marcas</h1>

          {can('brands', 'create') && <Header type="marca" typeUrl="brands" />}
        </div>

        <div className="bg-white rounded-lg shadow relative">
          <LoadingOverlay show={loading} text="Cargando marcas..." />

          <Table
            header={getHeaderTableBrands()}
            info={brands}
            view="brands"
            rol={usuario?.role}
            meta={meta}
            limit={limit}
            setPage={setPage}
            setLimit={setLimit}
            loading={loading}
            filters={filters}
            handleFilterChange={handleFilterChange}
            setSelected={setSelectedBrand}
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

        {selectedBrand && (
          <ViewModal
            data={selectedBrand}
            type="brands"
            onClose={() => setSelectedBrand(null)}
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
    </RoleGuard>
  );
}
