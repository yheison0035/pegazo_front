import apiFetch from '../../auth/client';

// Propietarios de inmuebles (vertical INMOBILIARIA). Rutas a /property-owners.
const qs = (params = {}) => {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== '' && v !== null && v !== undefined) q.set(k, String(v));
  });
  const s = q.toString();
  return s ? `?${s}` : '';
};
const json = (method, body) => ({ method, body: JSON.stringify(body ?? {}) });

export const getPropertyOwners = (params = {}) =>
  apiFetch(`/property-owners${qs(params)}`);
export const getPropertyOwner = (id) =>
  apiFetch(`/property-owners/${Number(id)}`);
export const createPropertyOwner = (dto) =>
  apiFetch('/property-owners', json('POST', dto));
export const updatePropertyOwner = (id, dto) =>
  apiFetch(`/property-owners/${Number(id)}`, json('PUT', dto));
export const deletePropertyOwner = (id) =>
  apiFetch(`/property-owners/${Number(id)}`, { method: 'DELETE' });
