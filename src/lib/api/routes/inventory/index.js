import apiFetch from '../../auth/client';

export async function getProducts(params = {}) {
  const { page = 1, limit = 10, ...filters } = params;

  const query = new URLSearchParams();

  query.set('page', String(page));
  query.set('limit', String(limit));

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) {
      query.set(key, String(value));
    }
  });

  // Sin caché: el stock debe verse siempre fresco (ej. tras aprobar una
  // solicitud de disminución) sin recargar la página.
  return apiFetch(`/inventory?${query.toString()}`, { cache: 'no-store' });
}

export async function getProductById(id) {
  return apiFetch(`/inventory/${id}`);
}

// Carga masiva por Excel: envía las filas YA normalizadas (el front parsea y
// mapea las columnas del cliente). Devuelve { data: { total, created, failed,
// errors } }.
export async function bulkImportProducts(items) {
  return apiFetch('/inventory/bulk-import', {
    method: 'POST',
    body: JSON.stringify({ items }),
  });
}

// Exporta todo el inventario a filas planas (para editar y reimportar).
export async function exportInventory(localId) {
  const qs = localId ? `?localId=${Number(localId)}` : '';
  return apiFetch(`/inventory/export${qs}`);
}

// Productos con stock bajo (stock total <= alerta de stock mínimo).
export async function restockProduct(id, amount) {
  return apiFetch(`/inventory/${id}/restock`, {
    method: 'PATCH',
    body: JSON.stringify({ amount }),
  });
}
export async function getLowStock(localId) {
  const qs = localId ? `?localId=${Number(localId)}` : '';
  return apiFetch(`/inventory/low-stock${qs}`);
}

// Productos por vencer (próximos 30 días o ya vencidos).
export async function getExpiring() {
  return apiFetch('/inventory/expiring');
}

export async function createProduct(dto) {
  const { id: _id, createdAt, updatedAt, color, sku, stock, ...cleanDto } = dto;

  const body = {
    ...cleanDto,
    brandId: Number(cleanDto.brandId) || null,
    categoryId: Number(cleanDto.categoryId) || null,
    localId: Number(cleanDto.localId) || null,
    providerId: Number(cleanDto.providerId) || null,
    minStock: Number(cleanDto.minStock) || 0,
  };

  return apiFetch('/inventory', { method: 'POST', body: JSON.stringify(body) });
}

export async function updateProduct(id, dto) {
  const {
    id: _id,
    createdAt,
    updatedAt,
    brand,
    category,
    images,
    local,
    provider,
    slug,
    stock,
    createdBy,
    createdById,
    updatedBy,
    updatedById,
    ...cleanDto
  } = dto;
  // OJO: publishInEcommerce NO se desestructura aquí; debe viajar en el payload,
  // si no, al editar el "Habilitar en tienda online" nunca se guarda (bug: el
  // precio online sí persistía pero el check no).

  const cleanVariants = Array.isArray(cleanDto.variants)
    ? cleanDto.variants.map((v) => ({
        ...(v.id ? { id: v.id } : {}),
        color: v.color,
        ...(v.size ? { size: v.size } : {}),
        stock: Number(v.stock),
      }))
    : [];

  const cleanFeatures = Array.isArray(cleanDto.features)
    ? cleanDto.features.map((v) => ({
        title: v.title,
        description: v.description,
        order: Number(v.order),
      }))
    : [];

  const cleanSpecifications = Array.isArray(cleanDto.specifications)
    ? cleanDto.specifications.map((v) => ({
        key: v.key,
        value: v.value,
        order: Number(v.order),
      }))
    : [];

  // SEGURIDAD: solo se envía lo que REALMENTE viene en el dto. Si no, un update
  // parcial (p. ej. solo { barcode }) mandaría variants:[] (vacía el stock) y
  // pondría local/categoría/marca en null y minStock en 0. Para cambios de un
  // solo campo usa quickEditProduct (PATCH); este PUT es la edición completa.
  const body = {
    ...cleanDto,
    ...(Array.isArray(cleanDto.variants) ? { variants: cleanVariants } : {}),
    ...(Array.isArray(cleanDto.features) ? { features: cleanFeatures } : {}),
    ...(Array.isArray(cleanDto.specifications)
      ? { specifications: cleanSpecifications }
      : {}),
    ...(cleanDto.localId !== undefined
      ? { localId: Number(cleanDto.localId) || null }
      : {}),
    ...(cleanDto.providerId !== undefined
      ? { providerId: Number(cleanDto.providerId) || null }
      : {}),
    ...(cleanDto.categoryId !== undefined
      ? { categoryId: Number(cleanDto.categoryId) || null }
      : {}),
    ...(cleanDto.brandId !== undefined
      ? { brandId: Number(cleanDto.brandId) || null }
      : {}),
    ...(cleanDto.minStock !== undefined
      ? { minStock: Number(cleanDto.minStock) || 0 }
      : {}),
  };

  return apiFetch(`/inventory/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
}

export async function deleteProduct(id) {
  return apiFetch(`/inventory/${id}`, { method: 'DELETE' });
}

// Carta ligera (nombre + disponible) para gestionar disponibilidad en cocina.
export async function getMenuAvailability() {
  return apiFetch('/inventory/menu', { cache: 'no-store' });
}

// Catálogo público (solo lectura) de un negocio por slug, para /booking/:slug.
export async function getPublicCatalog(slug) {
  return apiFetch(`/public/catalog/${encodeURIComponent(slug)}`, {
    cache: 'no-store',
  });
}

// Edición rápida SOLO del nombre (doble clic en la tabla de inventario). No
// toca el resto del producto; actualiza únicamente el nombre.
export async function renameProduct(id, name) {
  return apiFetch(`/inventory/${id}/name`, {
    method: 'PATCH',
    body: JSON.stringify({ name }),
  });
}

// Edición rápida de la cantidad para la TIENDA ONLINE (bucket virtual). No toca
// el stock real. `onlineStock` null/'' limpia el campo (la tienda usa el real).
export async function setOnlineStock(id, onlineStock) {
  return apiFetch(`/inventory/${id}/online-stock`, {
    method: 'PATCH',
    body: JSON.stringify({ onlineStock }),
  });
}

// Igual que el anterior pero POR COLOR: `variants` es un arreglo de
// { variantId, onlineStock } (null/'' limpia el bucket de esa variante). Fijar
// por color limpia el número único del producto (modos excluyentes).
export async function setOnlineStockByColor(id, variants) {
  return apiFetch(`/inventory/${id}/online-stock`, {
    method: 'PATCH',
    body: JSON.stringify({ variants }),
  });
}

// Edición rápida de campos sueltos desde la tabla (doble clic): se envían solo
// los que cambian. Campos: salePrice, onlinePrice, oldPrice, categoryId, brandId.
export async function quickEditProduct(id, patch) {
  return apiFetch(`/inventory/${id}/quick-edit`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
}

// Marca un plato disponible / no disponible (cocina/admin/dueño).
export async function setProductAvailability(id, available) {
  return apiFetch(`/inventory/${id}/availability`, {
    method: 'PATCH',
    body: JSON.stringify({ available }),
  });
}

// Sube media (imagen/video) para los BLOQUES DE USO de la tienda online de un
// producto y devuelve las URLs { url, type } (se guardan en ecommerceContent).
export async function uploadEcommerceMedia(productId, files) {
  const list = Array.from(files || []);
  if (!list.length) return { success: true, data: [] };

  const formData = new FormData();
  list.forEach((f) => formData.append('files', f));

  return apiFetch(`/inventory/${productId}/ecommerce-media`, {
    method: 'POST',
    body: formData,
    headers: undefined,
  });
}

export async function uploadProductImages(productId, images) {
  if (!Array.isArray(images)) return;

  const formData = new FormData();

  // Lista final en el orden en que quedaron (ya sin las eliminadas).
  const finalImages = images.filter((img) => !img._removed);

  // Archivos nuevos, en su orden.
  finalImages
    .filter((img) => img.file)
    .forEach((img) => formData.append('images', img.file));

  // Ids de las existentes que se conservan.
  finalImages
    .filter((img) => img.id)
    .forEach((img) => formData.append('keepImageIds', img.id));

  // Orden final: por cada imagen, su id (existente) o 'NEW' (archivo nuevo).
  // El backend usa esto para reposicionar TODO (incluida la "Principal").
  finalImages.forEach((img) =>
    formData.append('order', img.id ? String(img.id) : 'NEW')
  );

  return apiFetch(`/inventory/${productId}/images`, {
    method: 'PUT',
    body: formData,
    headers: undefined,
  });
}

// Productos publicados en la tienda online con sus FAQ, para el gestor
// centralizado (Tienda online → Preguntas frecuentes).
export async function getEcommerceFaqProducts() {
  return apiFetch('/inventory/ecommerce/faq-products', { cache: 'no-store' });
}

// Guarda SOLO las FAQ de un producto (no toca el resto del producto).
export async function updateProductFaq(id, faq) {
  return apiFetch(`/inventory/${id}/ecommerce-faq`, {
    method: 'PATCH',
    body: JSON.stringify({ faq }),
  });
}
