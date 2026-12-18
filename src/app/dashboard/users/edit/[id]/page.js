'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams } from 'next/navigation';
import AlertModal from '@/components/dashboard/modals/alertModal';
import DinamicForm from '@/components/dashboard/form/DinamicForm';
import { useAuth } from '@/context/authContext';
import useUsers from '@/lib/api/hooks/useUsers';
import { getFormFieldsUsers } from '@/lib/api/utils/users.config';

export default function EditUser() {
  const [formData, setFormData] = useState({});
  const { id } = useParams();
  const auth = useAuth();
  const usuario = auth?.usuario;
  const setUsuario = auth?.setUsuario;
  const {
    getUserById,
    updateUser,
    getMyProfile,
    updateMyProfile,
    loading,
  } = useUsers();
  const [alert, setAlert] = useState({ type: '', message: '', url: '' });

  // ¿El usuario está editando su propio perfil? En ese caso cualquier rol puede
  // hacerlo (autoservicio), pero NO puede cambiar su rol ni su correo.
  const isSelf = !!usuario?.id && Number(id) === Number(usuario.id);

  // Solo el dueño/administrador puede EDITAR las comisiones. Los demás roles las
  // ven pero no las pueden modificar (ni en su propio perfil).
  const canEditCommission = ['SUPER_ADMIN', 'ADMIN'].includes(usuario?.role);

  // Formulario: al editar el propio perfil, rol y correo quedan bloqueados y se
  // ocultan los campos administrativos (local y estado), que no son datos
  // personales y no puede cambiar por sí mismo. La comisión es solo-lectura
  // salvo para dueño/administrador.
  // El dueño/administrador NO gana comisión: en SU propio perfil no tiene sentido
  // mostrar esos campos. Al editar el perfil propio de un manager solo se ven sus
  // datos y el cambio de contraseña.
  const isManager = ['SUPER_ADMIN', 'ADMIN'].includes(usuario?.role);
  const isCommissionField = (name) =>
    name === 'commissionServiceRate' ||
    name === 'commissionProductRate' ||
    name === 'commissionCollectionRate';

  const formFields = useMemo(() => {
    const withCommission = getFormFieldsUsers(usuario?.company?.type).map((f) =>
      !canEditCommission && isCommissionField(f.name)
        ? { ...f, disabled: true }
        : f,
    );
    if (!isSelf) return withCommission;
    // Perfil propio: se agrupa en "Datos personales" y "Seguridad". Rol y correo
    // quedan bloqueados; local/estado y (para managers) comisiones se ocultan.
    const base = withCommission
      .filter(
        (f) =>
          f.name !== 'localId' &&
          f.name !== 'status' &&
          // Datos administrativos (laborales): el cargo de nómina electrónica y
          // el salario se gestionan en el módulo Usuarios, no en el perfil propio.
          f.name !== 'position' &&
          f.name !== 'salary' &&
          !(isManager && isCommissionField(f.name)),
      )
      .map((f) =>
        f.name === 'role' || f.name === 'email' ? { ...f, disabled: true } : f,
      );
    const personal = base.filter((f) => f.name !== 'password');
    const security = base.filter((f) => f.name === 'password');
    return [
      {
        type: 'section',
        name: 'sec-datos',
        label: 'Datos personales',
        required: false,
      },
      ...personal,
      {
        type: 'section',
        name: 'sec-seguridad',
        label: 'Seguridad',
        helperText: 'Cambia tu contraseña de acceso (déjala en blanco para no cambiarla).',
        required: false,
      },
      ...security,
    ];
  }, [isSelf, canEditCommission, isManager, usuario?.company?.type]);

  const fetchUser = useCallback(async () => {
    if (!id) return;
    try {
      const { data } = isSelf
        ? await getMyProfile()
        : await getUserById(Number(id));
      // Comisiones vienen como Decimal (o null); normalizamos a texto para el
      // input controlado ('' cuando no hay valor).
      setFormData({
        ...data,
        commissionServiceRate:
          data?.commissionServiceRate == null
            ? ''
            : String(data.commissionServiceRate),
        commissionProductRate:
          data?.commissionProductRate == null
            ? ''
            : String(data.commissionProductRate),
        commissionCollectionRate:
          data?.commissionCollectionRate == null
            ? ''
            : String(data.commissionCollectionRate),
      });
    } catch (err) {
      setAlert({
        type: 'warning',
        message: err.message || 'No tienes permisos',
        url: isSelf ? '/dashboard' : '/dashboard/users',
      });
    }
  }, [getUserById, getMyProfile, id, isSelf]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Campos internos que no se editan y que el validador del backend rechaza
    // si se reenvían (OTP de recuperación, marcas de tiempo, relaciones).
    const {
      resetOtpHash,
      resetOtpExpires,
      resetOtpAttempts,
      createdAt,
      updatedAt,
      company,
      local,
      managedLocals,
      ...payload
    } = formData;

    // Comisiones: vacío → null (sin configurar); si hay valor → número.
    const rate = (v) => {
      if (v === '' || v === null || v === undefined) return null;
      const n = Number(v);
      return Number.isFinite(n) ? n : null;
    };
    if (canEditCommission) {
      payload.commissionServiceRate = rate(payload.commissionServiceRate);
      payload.commissionProductRate = rate(payload.commissionProductRate);
      payload.commissionCollectionRate = rate(payload.commissionCollectionRate);
    } else {
      // Sin permiso: nunca enviamos la comisión (no la puede cambiar).
      delete payload.commissionServiceRate;
      delete payload.commissionProductRate;
      delete payload.commissionCollectionRate;
    }

    try {
      if (isSelf) {
        const { data } = await updateMyProfile(payload);
        // Reflejar los cambios en la sesión (nombre/avatar del sidebar, etc.)
        if (data && setUsuario) {
          const merged = { ...usuario, ...data };
          setUsuario(merged);
          localStorage.setItem('usuario', JSON.stringify(merged));
        }
        setAlert({
          type: 'success',
          message: 'Perfil actualizado correctamente.',
          url: '/dashboard',
        });
      } else {
        await updateUser(id, payload);
        setAlert({
          type: 'success',
          message: 'Usuario actualizado correctamente.',
          url: '/dashboard/users',
        });
      }
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.message || 'Error al actualizar',
      });
    }
  };

  return (
    <div className="max-w-full mx-auto bg-white shadow-lg rounded-2xl p-8 mt-6 border border-gray-100">
      <h2 className="text-3xl font-bold text-gray-800 mb-2">
        {isSelf ? 'Editar mi perfil' : 'Editar Usuario'}
      </h2>
      <p className="text-sm text-gray-500 mb-6">
        {isSelf
          ? 'Actualiza tus datos personales y tu contraseña. El rol y el correo no se pueden modificar.'
          : 'Modifica la información del usuario según sea necesario.'}
      </p>

      <DinamicForm
        formData={formData}
        formFields={formFields}
        setFormData={setFormData}
        handleSubmit={handleSubmit}
        loading={loading}
        mode="edit"
        usuario={usuario}
        module="users"
      />

      <AlertModal
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ type: '', message: '', url: '' })}
        url={alert.url}
      />
    </div>
  );
}
