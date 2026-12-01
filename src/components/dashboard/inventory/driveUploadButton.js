'use client';

import { CloudArrowUpIcon } from '@heroicons/react/24/outline';

// Botón "Subir fotos / videos para editar": abre la carpeta de Google Drive del
// producto para que el cliente suba sus fotos/videos (la IA de contenido ya lee
// esa carpeta). Solo aparece si el producto tiene carpeta conectada
// (driveFolderUrl). `compact` = versión chica para la tabla. `hasFiles` cambia
// el color: VERDE si la carpeta del Drive YA tiene fotos/videos (no hace falta
// abrirla), AZUL si aún está vacía (el cliente debe subir). Lo marca la IA de
// contenido vía driveHasFiles.
export default function DriveUploadButton({
  url,
  compact = false,
  label,
  hasFiles = false,
}) {
  if (!url) return null;

  if (compact) {
    const cls = hasFiles
      ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
      : 'bg-sky-50 text-sky-600 hover:bg-sky-100';
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        title="Subir fotos / videos para editar"
        className={`mt-1 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition ${cls}`}
      >
        <CloudArrowUpIcon className="h-3.5 w-3.5" />
        Fotos/videos
      </a>
    );
  }

  const cls = hasFiles
    ? 'bg-emerald-600 hover:bg-emerald-700'
    : 'bg-sky-600 hover:bg-sky-700';
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition ${cls}`}
    >
      <CloudArrowUpIcon className="h-5 w-5" />
      {label || 'Subir fotos / videos para editar'}
    </a>
  );
}
