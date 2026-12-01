'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  EllipsisHorizontalIcon,
  ChevronDownIcon,
} from '@heroicons/react/24/outline';

// Menú "⋯ Opciones" para el header de los módulos: recoge las acciones
// secundarias (exportar, importar, filtros, etc.) en un desplegable para que el
// header no se amontone. Recibe `items`: arreglo de
//   { label, icon?, href?, onClick?, active?, disabled?, danger? }
// (los valores falsy se ignoran, para poder usar condicionales en línea).
export default function OptionsMenu({ items = [], label = 'Opciones' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const visible = items.filter(Boolean);

  useEffect(() => {
    function onDoc(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    if (open) document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  if (visible.length === 0) return null;

  // ¿Hay alguna opción activa (ej. un filtro encendido)? Para avisar en el botón.
  const activeCount = visible.filter((i) => i.active).length;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm transition hover:border-orange-300 hover:text-orange-600"
      >
        <EllipsisHorizontalIcon className="h-5 w-5" />
        {label}
        {activeCount > 0 && (
          <span className="rounded-full bg-orange-100 px-1.5 text-[11px] font-bold text-orange-700">
            {activeCount}
          </span>
        )}
        <ChevronDownIcon
          className={`h-4 w-4 text-gray-400 transition ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-50 mt-1 w-60 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-gray-200 bg-white p-1.5 shadow-xl sm:left-auto sm:right-0">
          {visible.map((it, i) => {
            const Icon = it.icon;
            const base = `flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition ${
              it.disabled ? 'pointer-events-none opacity-50' : ''
            } ${
              it.active
                ? 'bg-orange-50 font-semibold text-orange-700'
                : it.danger
                  ? 'text-red-600 hover:bg-red-50'
                  : 'text-gray-700 hover:bg-gray-50'
            }`;
            const inner = (
              <>
                {Icon && <Icon className="h-4 w-4 flex-none" />}
                <span className="truncate">{it.label}</span>
              </>
            );
            return it.href ? (
              <Link
                key={i}
                href={it.href}
                onClick={() => setOpen(false)}
                className={base}
              >
                {inner}
              </Link>
            ) : (
              <button
                key={i}
                type="button"
                onClick={() => {
                  it.onClick?.();
                  setOpen(false);
                }}
                className={base}
              >
                {inner}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
