import apiFetch from '../../auth/client';

// Inmuebles (vertical INMOBILIARIA). Todas las rutas van a /properties.
const qs = (params = {}) => {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== '' && v !== null && v !== undefined) q.set(k, String(v));
  });
  const s = q.toString();
  return s ? `?${s}` : '';
};
const json = (method, body) => ({ method, body: JSON.stringify(body ?? {}) });

export const getProperties = (params = {}) => apiFetch(`/properties${qs(params)}`);
export const getProperty = (id) => apiFetch(`/properties/${Number(id)}`);
export const createProperty = (dto) => apiFetch('/properties', json('POST', dto));
export const updateProperty = (id, dto) =>
  apiFetch(`/properties/${Number(id)}`, json('PUT', dto));
export const setPropertyStatus = (id, status) =>
  apiFetch(`/properties/${Number(id)}/status`, json('PATCH', { status }));
export const deleteProperty = (id) =>
  apiFetch(`/properties/${Number(id)}`, { method: 'DELETE' });
