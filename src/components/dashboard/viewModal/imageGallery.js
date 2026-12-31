'use client';
import { useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { isVideoUrl } from '@/lib/inventory/media';

// Galería del producto en el modal "Ver". Puede traer videos cortos: se
// muestran con <video> (en la miniatura en silencio y en bucle; ampliado, con
// controles).
export default function ImageGallery({ images = [] }) {
  const [activeImage, setActiveImage] = useState(null);

  if (!images || images.length === 0) return null;

  return (
    <>
      <div className="mt-2 border-t border-gray-200 p-4 sm:p-6">
        <h3 className="mb-3 text-base font-semibold text-gray-800 sm:text-lg">
          Imágenes del Producto
        </h3>

        <div className="flex gap-3 overflow-x-auto pb-1">
          {images
            .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
            .map((img) => (
              <div
                key={img.id}
                className="relative min-w-[90px] h-[100px] rounded-lg overflow-hidden border border-gray-200 shadow-sm cursor-pointer hover:shadow-md transition"
                onClick={() => setActiveImage(img.url)}
              >
                {isVideoUrl(img.url) ? (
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
                    alt="Imagen producto"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
            ))}
        </div>
      </div>

      {activeImage && (
        <div className="fixed inset-0 bg-black/70 z-[60] flex items-center justify-center p-4">
          <div className="relative bg-white rounded-xl shadow-xl max-w-3xl w-full p-4">
            <button
              onClick={() => setActiveImage(null)}
              className="absolute top-3 right-3 z-10 text-gray-500 hover:text-gray-800 cursor-pointer"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>

            <div className="flex justify-center">
              {isVideoUrl(activeImage) ? (
                <video
                  src={activeImage}
                  controls
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  className="max-h-[80vh] object-contain rounded"
                />
              ) : (
                <img
                  src={activeImage}
                  alt="Vista ampliada"
                  className="max-h-[80vh] object-contain rounded"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
