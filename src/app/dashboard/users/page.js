'use client';

import { useCallback, useEffect, useState } from 'react';
import { PlusIcon } from '@heroicons/react/24/outline';
import ViewModal from '../../viewModal';
import Table from '@/components/dashboard/tables/table';
import Pagination from '@/components/dashboard/tables/segments/pagination';
import Button from '@/components/ui/Button';
import RoleGuard from '@/auth/roleGuard';
import { useAuth } from '@/context/authContext';
import { Roles, ALL_EXCEPT_BARBER } from '@/config/roles';
import useUsers from '@/lib/api/hooks/useUsers';
import { useLocalScope } from '@/context/localScopeContext';
import {
  getHeaderTableUsers,
  viewModalConfig,
} from '@/lib/api/utils/users.config';
import ConfirmDeleteModal from '@/components/dashboard/tables/segments/confirmDeleteModal';
import AlertModal from '@/components/dashboard/modals/alertModal';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import AvatarUploader from '@/components/ui/AvatarUploader';
import { setUserAvatar } from '@/lib/api/routes/users';
import useColumnFilters from '@/components/dashboard/tables/hooks/useColumnFilters';
import { useDebounce } from '@/components/dashboard/tables/hooks/useDebounce';

export default function Users() {
  const auth = useAuth();
  const usuario = auth?.usuario;
  const { getUsers, deleteUser, loading } = useUsers();
  const { activeLocal } = useLocalScope();

  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [selectedUser, setSelectedUser] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [alert, setAlert] = useState({});
  const [avatarTarget, setAvatarTarget] = useState(null); // usuario cuya foto se cambia

  // Guarda la foto del usuario (sin abrir el editor). La subida/optimización la
  // hace AvatarUploader; aquí solo persistimos la URL y refrescamos la lista.
  const handleAvatarChange = async (url) => {
    if (!avatarTarget) return;
    const id = avatarTarget.id;
    try {
      await setUserAvatar(id, url);
      setUsers((list) => list.map((u) => (u.id === id ? { ...u, avatar: url || null } : u)));
      setAvatarTarget((t) => (t ? { ...t, avatar: url || null } : t));
    } catch (e) {
      setAlert({ type: 'error', message: e?.message || 'No se pudo cambiar la foto.' });
    }
  };

  const { filters, handleFilterChange } = useColumnFilters({
    role: '',
    name: '',
    managedLocals: '',
    localId: '',
    document: '',
    email: '',
    phone: '',
    address: '',
    status: '',
  });

  const debouncedFilters = useDebounce(filters, 400);

  const fetchUsers = useCallback(async () => {
    const res = await getUsers({
      page,
      limit,
      ...debouncedFilters,
      ...(activeLocal ? { localId: activeLocal } : {}),
    });

    setUsers(res.data);
    setMeta(res.meta);
  }, [getUsers, page, limit, debouncedFilters, activeLocal]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleDeleteClick = (id, name) => {
    setDeleteTarget({ id, name, type: 'este usuario' });
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    // Evita doble envio: el loading del hook es compartido entre la lista, la
    // foto y el borrado. Un estado propio solo refleja esta operacion.
    if (deleting) return;
    setDeleting(true);
    try {
      await deleteUser(deleteTarget.id);
      setShowDeleteModal(false);
      setDeleteTarget(null);
      fetchUsers();
      setAlert({ type: 'success', message: 'Usuario eliminado.' });
    } catch (e) {
      setShowDeleteModal(false);
      setAlert({
        type: 'error',
        message: e?.message || 'No se pudo eliminar el usuario.',
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <RoleGuard allowedRoles={ALL_EXCEPT_BARBER}>
      <div className="w-full p-2 sm:p-4">
        <div className="flex justify-between mb-4">
          <h1 className="text-2xl font-semibold">Listado de Usuarios</h1>

          <Button variant="add" icon={PlusIcon} href="/dashboard/users/new">
            Agregar usuario
          </Button>
        </div>

        <div className="bg-white rounded-lg shadow relative">
          <LoadingOverlay show={loading} text="Cargando usuarios..." />

          <Table
            header={getHeaderTableUsers()}
            info={users}
            view="users"
            rol={usuario?.role}
            meta={meta}
            limit={limit}
            setPage={setPage}
            setLimit={setLimit}
            loading={loading}
            filters={filters}
            handleFilterChange={handleFilterChange}
            setSelected={setSelectedUser}
            handleDeleteClick={handleDeleteClick}
            onEditAvatar={setAvatarTarget}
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

        {selectedUser && (
          <ViewModal
            data={selectedUser}
            type="user"
            onClose={() => setSelectedUser(null)}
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

        {avatarTarget && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setAvatarTarget(null)}
          >
            <div
              className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="mb-1 text-lg font-bold text-gray-800">Foto del usuario</h2>
              <p className="mb-4 text-sm text-gray-500">{avatarTarget.name}</p>
              <AvatarUploader
                value={avatarTarget.avatar || ''}
                shape="card"
                hint=""
                showButton
                onChange={handleAvatarChange}
              />
              <div className="mt-6 flex justify-end">
                <Button variant="secondary" onClick={() => setAvatarTarget(null)}>
                  Cerrar
                </Button>
              </div>
            </div>
          </div>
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
