'use client';

import { useRef, useState } from 'react';
import {
  XMarkIcon,
  PlusIcon,
  PhotoIcon,
  CameraIcon,
} from '@heroicons/react/24/outline';
import PhotoStudioModal from './photoStudioModal';
import { formatImageFile } from '@/lib/imaging/formatImage';
import { MAX_MEDIA_MB, isVideoFile, isVideoItem } from '@/lib/inventory/media';

export default function ImageUploader({
  images,
  setImages,
  showImages,
  setShowImages,
}) {
  const inputRef = useRef(null);
  const dragItem = useRef(null);
  const dragOverItem = useRef(null);
  const [studioOpen, setStudioOpen] = useState(false);
  const [mediaError, setMediaError] = useState('');

  // Foto lista desde el estudio: entra como una imagen nueva más (archivo).
  const handleStudioResult = ({ file, url }) => {
    setImages((prev) => [...prev, { id: null, file, url }]);
  };

  const handleFileSelect = async (e) => {
    const selected = Array.from(e.target.files);
    if (inputRef.current) inputRef.current.value = '';

    // Videos cortos: el backend acepta hasta MAX_MEDIA_MB por archivo.
    const tooBig = selected.filter(
      (f) => isVideoFile(f) && f.size > MAX_MEDIA_MB * 1024 * 1024
    );
    setMediaError(
      tooBig.length
        ? `El video "${tooBig[0].name}" pesa más de ${MAX_MEDIA_MB} MB. Usa un video más corto o comprimido.`
        : ''
    );
    const files = selected.filter((f) => !tooBig.includes(f));

    // Optimiza cada imagen (redimensiona + WebP) antes de previsualizar/subir.
    // Los videos se suben tal cual.
    const newImages = await Promise.all(
      files.map(async (file) => {
        if (isVideoFile(file)) {
          return { id: null, file, url: URL.createObjectURL(file) };
        }
        let out = file;
        try {
          out = await formatImageFile(file, 'product');
        } catch {
          out = file; // si no se puede optimizar, sube el original
        }
        return { id: null, file: out, url: URL.createObjectURL(out) };
      }),
    );

    setImages((prev) => [...prev, ...newImages]);
  };

  const removeImage = (index) => {
    // Se quita de la lista (nueva o existente). Las existentes que ya no estén
    // en la lista el backend las elimina al guardar (no están en keepImageIds).
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  // Reordenar imágenes
  const handleSort = () => {
    if (dragItem.current === null || dragOverItem.current === null) return;

    const items = [...images];
    const draggedItemContent = items[dragItem.current];
    items.splice(dragItem.current, 1);
    items.splice(dragOverItem.current, 0, draggedItemContent);

    dragItem.current = null;
    dragOverItem.current = null;

    setImages(items);
  };

  // "Principal" = la primera FOTO (un video nunca es la imagen principal).
  const principalIndex = images.findIndex((img) => !isVideoItem(img));

  return (
    <div className="mt-8">
      <button
        type="button"
        onClick={() => setShowImages(!showImages)}
        className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900 cursor-pointer"
      >
        <PhotoIcon className="w-5 h-5" />
        ¿Deseas agregar imágenes?
      </button>

      {(showImages || images.length > 0) && (
        <div className="mt-4 rounded-xl border border-dashed border-gray-300 p-4 bg-gray-50">
          <p className="text-sm text-gray-500 mb-3">
            Arrastra las imágenes para cambiar el orden. La primera foto será la
            imagen principal. También puedes agregar videos cortos (hasta{' '}
            {MAX_MEDIA_MB} MB).
          </p>

          {mediaError && (
            <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {mediaError}
            </p>
          )}

          <button
            type="button"
            onClick={() => setStudioOpen(true)}
            className="mb-3 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-orange-600 to-[#111827] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
          >
            <CameraIcon className="h-5 w-5" />
            Tomar / editar foto tipo tienda
          </button>

          <div className="flex items-center gap-3 flex-wrap">
            {images.map((img, index) => (
              <div
                key={index}
                draggable
                onDragStart={() => (dragItem.current = index)}
                onDragEnter={() => (dragOverItem.current = index)}
                onDragEnd={handleSort}
                onDragOver={(e) => e.preventDefault()}
                className="relative group w-[70px] h-[80px] rounded-lg overflow-hidden border-2 bg-white border-gray-300 shadow-sm cursor-move"
              >
                {isVideoItem(img) ? (
                  <>
                    <video
                      src={img.url}
                      muted
                      loop
                      autoPlay
                      playsInline
                      preload="metadata"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-1 right-1 rounded bg-black/60 px-1 py-0.5 text-[9px] font-semibold text-white">
                      VIDEO
                    </span>
                  </>
                ) : (
                  <img
                    src={img.url}
                    alt={`Imagen ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                )}

                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition cursor-pointer"
                >
                  <XMarkIcon className="w-5 h-5 text-white" />
                </button>

                {index === principalIndex && (
                  <span className="absolute top-1 left-1 bg-orange-500 text-white text-[10px] px-1.5 py-0.5 rounded">
                    Principal
                  </span>
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="w-[70px] h-[80px] flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 text-gray-400 hover:border-gray-400 hover:text-gray-600 transition cursor-pointer"
            >
              <PlusIcon className="w-5 h-5" />
              <span className="text-[10px] mt-1">Agregar</span>
            </button>

            <input
              ref={inputRef}
              type="file"
              accept="image/*,video/*"
              multiple
              className="hidden"
              onChange={handleFileSelect}
            />
          </div>
        </div>
      )}

      <PhotoStudioModal
        open={studioOpen}
        onClose={() => setStudioOpen(false)}
        onResult={handleStudioResult}
      />
    </div>
  );
}
