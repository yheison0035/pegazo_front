// Galería del producto: fotos y videos cortos comparten la misma lista de
// "imágenes" (InventoryImage). Un video se reconoce por su URL de Cloudinary
// ("/video/upload/") o por su extensión; un archivo nuevo, por su mimetype.
const VIDEO_EXTENSIONS = ['.mp4', '.webm', '.mov'];

// Tamaño máximo por archivo que acepta el backend en PUT /inventory/:id/images.
export const MAX_MEDIA_MB = 25;

export function isVideoUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const lower = url.toLowerCase();
  if (lower.includes('/video/upload/')) return true;
  const path = lower.split(/[?#]/)[0];
  return VIDEO_EXTENSIONS.some((ext) => path.endsWith(ext));
}

export function isVideoFile(file) {
  return String(file?.type || '').startsWith('video/');
}

// ¿El elemento de la galería es un video? Acepta { url, file } o una URL. Las
// vistas previas locales (blob:) se reconocen por el archivo.
export function isVideoItem(item) {
  if (!item) return false;
  if (typeof item === 'string') return isVideoUrl(item);
  return isVideoFile(item.file) || isVideoUrl(item.url);
}

// Imagen principal para tablas y cards: la primera que NO es un video.
export function firstImageUrl(images) {
  const found = (images || []).find((img) => img && !isVideoItem(img));
  if (!found) return null;
  return typeof found === 'string' ? found : found.url || null;
}

// Solo las fotos de una lista de URLs (o de objetos { url }).
export function onlyImages(images) {
  return (images || []).filter((img) => img && !isVideoItem(img));
}
