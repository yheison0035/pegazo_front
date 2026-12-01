'use client';

import { CloudArrowUpIcon } from '@heroicons/react/24/outline';

// Botón "Subir fotos / videos": abre la carpeta de Google Drive del producto en
// una pestaña nueva para que el cliente suba sus fotos/videos (la IA de
// contenido ya lee esa carpeta). Solo aparece si el producto tiene carpeta
// conectada (driveFolderUrl). `compact` = versión chica para la tabla.
export default function DriveUploadButton({ url, compact = false, label }) {
  if (!url) return null;

  if (compact) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        title="Subir fotos / videos al Drive"
        className="mt-1 inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2 py-1 text-[11px] font-semibold text-sky-600 transition hover:bg-sky-100"
      >
        <CloudArrowUpIcon className="h-3.5 w-3.5" />
        Fotos/videos
      </a>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-700"
    >
      <CloudArrowUpIcon className="h-5 w-5" />
      {label || 'Subir fotos / videos al Drive'}
    </a>
  );
}
