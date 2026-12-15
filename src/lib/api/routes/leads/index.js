import apiFetch from '../../auth/client';

// Prospectos / embudo (vertical INMOBILIARIA). Rutas a /leads.
const qs = (params = {}) => {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== '' && v !== null && v !== undefined) q.set(k, String(v));
  });
  const s = q.toString();
  return s ? `?${s}` : '';
};
const json = (method, body) => ({ method, body: JSON.stringify(body ?? {}) });

export const getLeads = (params = {}) => apiFetch(`/leads${qs(params)}`);
export const getLeadsBoard = (params = {}) => apiFetch(`/leads/board${qs(params)}`);
export const getLead = (id) => apiFetch(`/leads/${Number(id)}`);
export const createLead = (dto) => apiFetch('/leads', json('POST', dto));
export const updateLead = (id, dto) =>
  apiFetch(`/leads/${Number(id)}`, json('PUT', dto));
export const setLeadStage = (id, stage) =>
  apiFetch(`/leads/${Number(id)}/stage`, json('PATCH', { stage }));
export const deleteLead = (id) =>
  apiFetch(`/leads/${Number(id)}`, { method: 'DELETE' });
