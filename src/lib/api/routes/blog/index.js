import apiFetch from '../../auth/client';

// Blog de la tienda: el dueño escribe y publica artículos desde el CRM. En la
// tienda se muestran (sección /blog + bloque en el inicio) solo si el blog está
// activado en Tienda online → opciones.

// Lista de artículos de la empresa (admin). params opcional: { status }.
export async function getBlogPosts(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.append(k, v);
  });
  const q = qs.toString();
  return apiFetch(`/blog/posts${q ? `?${q}` : ''}`);
}

// Un artículo por id (para editar).
export async function getBlogPost(id) {
  return apiFetch(`/blog/posts/${id}`);
}

// Crear artículo.
export async function createBlogPost(dto) {
  return apiFetch('/blog/posts', {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

// Actualizar artículo.
export async function updateBlogPost(id, dto) {
  return apiFetch(`/blog/posts/${id}`, {
    method: 'PUT',
    body: JSON.stringify(dto),
  });
}

// Eliminar artículo.
export async function deleteBlogPost(id) {
  return apiFetch(`/blog/posts/${id}`, {
    method: 'DELETE',
  });
}
