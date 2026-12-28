'use client';

import { useCallback, useEffect, useState } from 'react';
import useLiveRefresh from "@/hooks/useLiveRefresh";
import { PlusIcon } from '@heroicons/react/24/outline';
import Button from '@/components/ui/Button';

import RoleGuard from '@/auth/roleGuard';
import { Roles, ALL_EXCEPT_BARBER } from '@/config/roles';
import { useAuth } from '@/context/authContext';

import useLocals from '@/lib/api/hooks/useLocals';

import Table from '@/components/dashboard/tables/table';
import Pagination from '@/components/dashboard/tables/segments/pagination';
import ViewModal from '../../viewModal';
import ConfirmDeleteModal from '@/components/dashboard/tables/segments/confirmDeleteModal';
import AlertModal from '@/components/dashboard/modals/alertModal';
import LoadingOverlay from '@/components/ui/LoadingOverlay';

import {
  getHeaderTableLocals,
  viewModalConfig,
} from '@/lib/api/utils/locals.config';

import useColumnFilters from '@/components/dashboard/tables/hooks/useColumnFilters';
import { useDebounce } from '@/components/dashboard/tables/hooks/useDebounce';

export default function Locals() {
  const auth = useAuth();
  const usuario = auth?.usuario;
  const { getLocals, deleteLocal, loading } = useLocals();

  const [locals, setLocals] = useState([]);
  const [meta, setMeta] = useState(null);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [selectedLocals, setSelectedLocals] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [alert, setAlert] = useState({});

  const { filters, handleFilterChange } = useColumnFilters({
    name: '',
    address: '',
    city: '',
    managerId: '',
    phone: '',
    status: '',
  });

  const debouncedFilters = useDebounce(filters, 400);

  const fetchLocals = useCallback(async () => {
    const res = await getLocals({
      page,
      limit,
      ...debouncedFilters,
    });

    setLocals(res.data);
    setMeta(res.meta);
  }, [getLocals, page, limit, debouncedFilters]);

  useEffect(() => {
    fetchLocals();
  }, [fetchLocals]);

  // Datos en vivo: refresca al volver a la pestana/foco y cada 20s.
  useLiveRefresh(fetchLocals);

  const handleDeleteClick = (id, name) => {
    setDeleteTarget({ id, name, type: 'este local' });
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
      await deleteLocal(deleteTarget.id);
      setShowDeleteModal(false);
      setDeleteTarget(null);
      fetchLocals();
    } catch (err) {
      setShowDeleteModal(false);
      setDeleteTarget(null);
      setAlert({ type: 'error', message: err?.message || 'No se pudo eliminar.' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <RoleGuard allowedRoles={ALL_EXCEPT_BARBER}>
      <div className="w-full p-2 sm:p-4">
        <div className="flex flex-col md:flex-row justify-between mb-4 gap-4">
          <h1 className="text-2xl font-semibold">Listado de Locales</h1>

          <Button variant="add" icon={PlusIcon} href="/dashboard/locals/new">
            Agregar local
          </Button>
        </div>

        <div className="bg-white rounded-lg shadow relative">
          <LoadingOverlay show={loading} text="Cargando locales..." />

          <Table
            header={getHeaderTableLocals()}
            info={locals}
            view="locals"
            rol={usuario?.role}
            meta={meta}
            limit={limit}
            setPage={setPage}
            setLimit={setLimit}
            loading={loading}
            filters={filters}
            handleFilterChange={(name, value) => {
              setPage(1);
              handleFilterChange(name, value);
            }}
            setSelected={setSelectedLocals}
            handleDeleteClick={handleDeleteClick}
          />

          {meta && (
            <Pagination
            hideOnMobile
              page={meta.page}
              totalPages={meta.totalPages}
              limit={limit}
              setPage={setPage}
              setLimit={(newLimit) => {
                setLimit(newLimit);
                setPage(1);
              }}
            />
          )}
        </div>

        {selectedLocals && (
          <ViewModal
            data={selectedLocals}
            type="locals"
            onClose={() => setSelectedLocals(null)}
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
