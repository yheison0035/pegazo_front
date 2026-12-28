'use client';

import { useCallback, useEffect, useState } from 'react';
import useLiveRefresh from '@/hooks/useLiveRefresh';
import {
  PlusIcon,
  CalendarDaysIcon,
  ListBulletIcon,
  PaintBrushIcon,
} from '@heroicons/react/24/outline';
import AppointmentsCalendar from '@/components/dashboard/appointments/AppointmentsCalendar';
import { useLocalScope } from '@/context/localScopeContext';
import Button from '@/components/ui/Button';

import RoleGuard from '@/auth/roleGuard';
import { Roles } from '@/config/roles';
import { useAuth } from '@/context/authContext';
import useTerms from '@/hooks/useTerms';

import Table from '@/components/dashboard/tables/table';
import Pagination from '@/components/dashboard/tables/segments/pagination';
import ViewModal from '../../viewModal';
import ConfirmDeleteModal from '@/components/dashboard/tables/segments/confirmDeleteModal';
import AlertModal from '@/components/dashboard/modals/alertModal';
import LoadingOverlay from '@/components/ui/LoadingOverlay';

import {
  getHeaderTableAppointments,
  viewModalConfig,
} from '@/lib/api/utils/appointments.config';

import useColumnFilters from '@/components/dashboard/tables/hooks/useColumnFilters';
import { useDebounce } from '@/components/dashboard/tables/hooks/useDebounce';
import useAppointments from '@/lib/api/hooks/useAppointments';

export default function Appointments() {
  const { getAppointments, deleteAppointment, loading } = useAppointments();

  const [appointments, setAppointments] = useState([]);
  const [meta, setMeta] = useState(null);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [view, setView] = useState('calendar'); // 'calendar' | 'list'

  const [selectedAppointments, setSelectedAppointments] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [alert, setAlert] = useState({});
  const auth = useAuth();
  const t = useTerms();
  const usuario = auth?.usuario;

  const { filters, handleFilterChange } = useColumnFilters({
    name: '',
    address: '',
    city: '',
    managerId: '',
    phone: '',
    status: '',
  });

  const debouncedFilters = useDebounce(filters, 400);

  // Sede elegida por el dueño (vacío = todas sus sedes). Un empleado no ve el
  // selector: siempre es su local.
  // Sede activa del selector global (reemplaza el desplegable por módulo).
  const { activeLocal: viewLocal } = useLocalScope();

  const fetchAppointments = useCallback(async () => {
    const res = await getAppointments({
      page,
      limit,
      ...debouncedFilters,
      ...(viewLocal ? { localId: viewLocal } : {}),
    });

    setAppointments(res.data);
    setMeta(res.meta);
  }, [getAppointments, page, limit, debouncedFilters, viewLocal]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  useLiveRefresh(fetchAppointments);

  const handleDeleteClick = (id, name) => {
    setDeleteTarget({ id, name, type: 'esta cita' });
    setShowDeleteModal(true);
  };

  // Si el backend rechaza el borrado (p. ej. registro con ventas asociadas),
  // se cierra la confirmación y se avisa el motivo; antes la promesa quedaba
  // sin capturar y el usuario no veía nada.
  const confirmDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      await deleteAppointment(deleteTarget.id);
      setShowDeleteModal(false);
      setDeleteTarget(null);
      fetchAppointments();
    } catch (err) {
      setShowDeleteModal(false);
      setDeleteTarget(null);
      setAlert({ type: 'error', message: err?.message || 'No se pudo eliminar.' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <RoleGuard allowedRoles={Object.values(Roles)}>
      <div className="w-full p-2 sm:p-4">
        <div className="flex flex-col md:flex-row justify-between mb-4 gap-4">
          <h1 className="text-2xl font-semibold">
            {['BARBERO', 'PROFESIONAL'].includes(usuario?.role)
              ? 'Mis citas'
              : 'Listado de Citas'}
          </h1>

          <div className="flex items-center gap-3">
            {/* Switch Calendario / Lista */}
            <div className="inline-flex rounded-xl border border-gray-200 bg-white p-0.5">
              <button
                onClick={() => setView('calendar')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                  view === 'calendar'
                    ? 'bg-orange-500 text-white'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <CalendarDaysIcon className="h-4 w-4" /> Calendario
              </button>
              <button
                onClick={() => setView('list')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                  view === 'list'
                    ? 'bg-orange-500 text-white'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <ListBulletIcon className="h-4 w-4" /> Lista
              </button>
            </div>


            {/* Solo el DUEÑO: el diseño de la página de citas es lo único
                compartido entre sedes. */}
            {usuario?.role === 'SUPER_ADMIN' && (
              <Button
                variant="secondary"
                icon={PaintBrushIcon}
                href="/dashboard/appointments/design"
              >
                Diseño de la página
              </Button>
            )}

            {/* El barbero solo visualiza: no puede crear citas. */}
            {!['BARBERO', 'PROFESIONAL'].includes(usuario?.role) && (
              <Button
                variant="add"
                icon={PlusIcon}
                href="/dashboard/appointments/new"
              >
                Agregar cita
              </Button>
            )}
          </div>
        </div>

        {view === 'calendar' && <AppointmentsCalendar localId={viewLocal} />}

        {view === 'list' && (
        <div className="bg-white rounded-lg shadow relative">
          <LoadingOverlay show={loading} text="Cargando citas..." />

          <Table
            header={getHeaderTableAppointments(t)}
            info={appointments}
            view="appointments"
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
            setSelected={setSelectedAppointments}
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
        )}

        {selectedAppointments && (
          <ViewModal
            data={selectedAppointments}
            type="appointments"
            onClose={() => setSelectedAppointments(null)}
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
