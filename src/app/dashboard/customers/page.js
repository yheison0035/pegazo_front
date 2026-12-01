'use client';

import { useCallback, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import useLiveRefresh from "@/hooks/useLiveRefresh";
import { PlusIcon } from '@heroicons/react/24/outline';
import ViewModal from '../../viewModal';
import Table from '@/components/dashboard/tables/table';
import Pagination from '@/components/dashboard/tables/segments/pagination';
import Button from '@/components/ui/Button';
import RoleGuard from '@/auth/roleGuard';
import { useAuth } from '@/context/authContext';
import { Roles, ALL_EXCEPT_BARBER } from '@/config/roles';
import useCustomers from '@/lib/api/hooks/useCustomers';
import useTerms from '@/hooks/useTerms';
import {
  getHeaderTableCustomers,
  viewModalConfig,
} from '@/lib/api/utils/customers.config';
import ConfirmDeleteModal from '@/components/dashboard/tables/segments/confirmDeleteModal';
import AlertModal from '@/components/dashboard/modals/alertModal';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import { useLocalScope } from '@/context/localScopeContext';
import useColumnFilters from '@/components/dashboard/tables/hooks/useColumnFilters';
import { useDebounce } from '@/components/dashboard/tables/hooks/useDebounce';

export default function Customers() {
  const auth = useAuth();
  const usuario = auth?.usuario;
  const t = useTerms();
  const { getCustomers, getCustomerById, deleteCustomer, loading } =
    useCustomers();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [customers, setCustomers] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [alert, setAlert] = useState({});

  const { filters, handleFilterChange } = useColumnFilters({
    type_document: '',
    document: '',
    name: '',
    email: '',
    localId: '',
    phone: '',
    city: '',
    status: '',
    source: '',
  });

  const debouncedFilters = useDebounce(filters, 400);

  // Sede elegida por el dueño (vacío = todas). Tiene prioridad sobre el filtro
  // de columna. Un empleado no ve el selector: siempre es su local.
  // Sede activa del selector global (reemplaza el desplegable por módulo).
  const { activeLocal: viewLocal } = useLocalScope();

  const fetchCustomers = useCallback(async () => {
    const res = await getCustomers({
      page,
      limit,
      ...debouncedFilters,
      ...(viewLocal ? { localId: viewLocal } : {}),
    });

    setCustomers(res.data);
    setMeta(res.meta);
  }, [getCustomers, page, limit, debouncedFilters, viewLocal]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  // Deep-link desde el buscador global (⌘K): /dashboard/customers?open=<id>
  // abre el detalle del cliente directamente y limpia el parámetro.
  useEffect(() => {
    const openId = searchParams.get('open');
    if (!openId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await getCustomerById(Number(openId));
        const cust = res?.data || res;
        if (!cancelled && cust) setSelectedCustomer(cust);
      } catch {
        /* si no existe, no pasa nada */
      } finally {
        router.replace('/dashboard/customers');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [searchParams, getCustomerById, router]);

  // Datos en vivo: refresca al volver a la pestana/foco y cada 20s.
  useLiveRefresh(fetchCustomers);

  const handleDeleteClick = (id, name) => {
    setDeleteTarget({ id, name, type: 'este cliente' });
    setShowDeleteModal(true);
  };

  // Si el backend rechaza el borrado (p. ej. registro con ventas asociadas),
  // se cierra la confirmación y se avisa el motivo; antes la promesa quedaba
  // sin capturar y el usuario no veía nada.
  const confirmDelete = async () => {
    try {
      await deleteCustomer(deleteTarget.id);
      setShowDeleteModal(false);
      setDeleteTarget(null);
      fetchCustomers();
    } catch (err) {
      setShowDeleteModal(false);
      setDeleteTarget(null);
      setAlert({ type: 'error', message: err?.message || 'No se pudo eliminar.' });
    }
  };

  return (
    <RoleGuard allowedRoles={ALL_EXCEPT_BARBER}>
      <div className="w-full p-2 sm:p-4">
        <div className="flex justify-between mb-4">
          <h1 className="text-2xl font-semibold">
            Listado de {t.customerPlural}
          </h1>

          <div className="flex items-center gap-2">
            <Button
              variant="add"
              icon={PlusIcon}
              href="/dashboard/customers/new"
            >
              Agregar {t.customer.toLowerCase()}
            </Button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow relative">
          <LoadingOverlay show={loading} text="Cargando clientes..." />

          <Table
            header={getHeaderTableCustomers()}
            info={customers}
            view="customers"
            rol={usuario?.role}
            meta={meta}
            limit={limit}
            setPage={setPage}
            setLimit={setLimit}
            loading={loading}
            filters={filters}
            handleFilterChange={handleFilterChange}
            setSelected={setSelectedCustomer}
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

        {selectedCustomer && (
          <ViewModal
            data={selectedCustomer}
            type="customers"
            onClose={() => setSelectedCustomer(null)}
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
            loading={loading}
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
