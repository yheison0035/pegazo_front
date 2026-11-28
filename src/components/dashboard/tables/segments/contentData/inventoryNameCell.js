'use client';

import { useEffect, useRef, useState } from 'react';
import { CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { renameProduct } from '@/lib/api/routes/inventory';
import usePermissions from '@/hooks/usePermissions';

// Celda del NOMBRE en la tabla de inventario con edición en línea: doble clic
// sobre el nombre lo vuelve editable y aparecen dos botones (guardar / cancelar)
// al lado. Es un atajo para corregir el nombre sin abrir la edición completa.
// Guarda SOLO el nombre (PATCH /inventory/:id/name). Aplica a cualquier tipo de
// negocio con inventario; requiere permiso de edición de inventario.
export default function InventoryNameCell({ info, onRenamed }) {
  const { can } = usePermissions();
  const canEdit = can('inventory', 'edit');

  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(info?.name || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  // Si el nombre cambia desde fuera (recarga de la lista) y no estamos editando,
  // se sincroniza el valor mostrado.
  useEffect(() => {
    if (!editing) setValue(info?.name || '');
  }, [info?.name, editing]);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  const startEdit = () => {
    if (!canEdit || saving) return;
    setError('');
    setValue(info?.name || '');
    setEditing(true);
  };

  const cancel = () => {
    setEditing(false);
    setError('');
    setValue(info?.name || '');
  };

  const save = async () => {
    const clean = value.trim();
    if (!clean) {
      setError('El nombre no puede estar vacío.');
      return;
    }
    if (clean === (info?.name || '')) {
      cancel();
      return;
    }
    setSaving(true);
    setError('');
    try {
      const res = await renameProduct(info.id, clean);
      const newName = res?.data?.name ?? clean;
      onRenamed?.(info.id, newName);
      setValue(newName);
      setEditing(false);
    } catch (e) {
      setError(e?.message || 'No se pudo guardar el nombre.');
    } finally {
      setSaving(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      save();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancel();
    }
  };

  if (editing) {
    return (
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-1.5">
          <input
            ref={inputRef}
            type="text"
            value={value}
            disabled={saving}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            aria-label="Editar nombre del producto"
            // El ancho crece con el texto (en 'ch') para que el nombre se vea
            // COMPLETO al editar; en móvil/tarjeta se acota al contenedor
            // (max-w-full) y en escritorio la tabla hace scroll si es muy largo.
            style={{ width: `${Math.max(value.length + 2, 18)}ch` }}
            className="max-w-full min-w-[160px] rounded-lg border border-orange-300 bg-white px-2 py-1 text-[13px] text-gray-800 shadow-sm focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 sm:text-sm"
          />
          <button
            type="button"
            onClick={save}
            disabled={saving}
            title="Guardar"
            aria-label="Guardar nombre"
            className="inline-flex h-7 w-7 flex-none items-center justify-center rounded-lg bg-orange-500 text-white transition hover:bg-orange-600 disabled:opacity-60"
          >
            <CheckIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={cancel}
            disabled={saving}
            title="Cancelar"
            aria-label="Cancelar edición"
            className="inline-flex h-7 w-7 flex-none items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 transition hover:bg-gray-50 hover:text-gray-700 disabled:opacity-60"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>
        {error && <span className="text-[11px] text-red-500">{error}</span>}
      </div>
    );
  }

  return (
    <span
      onDoubleClick={startEdit}
      title={canEdit ? 'Doble clic para editar el nombre' : undefined}
      className={
        canEdit
          ? 'cursor-text rounded px-1 -mx-1 transition hover:bg-orange-100/60'
          : undefined
      }
    >
      {value || '---'}
    </span>
  );
}
