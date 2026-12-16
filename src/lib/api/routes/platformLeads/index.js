import apiFetch from '../../auth/client';
// (funciones de archivar/eliminar definidas abajo)

// Embudo comercial de Pegazo (prospectos que quieren adquirir Pegazo).
// Solo SUPER_PLATFORM_ADMIN.

export async function listPlatformLeads(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.append(k, v);
  });
  const q = qs.toString();
  return apiFetch(`/platform-leads${q ? `?${q}` : ''}`);
}

export async function getPlatformLead(id) {
  return apiFetch(`/platform-leads/${id}`);
}

export async function updatePlatformLead(id, dto) {
  return apiFetch(`/platform-leads/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
}

// Respuesta manual al cliente (una persona toma la conversación por WhatsApp).
export async function replyPlatformLead(id, text) {
  return apiFetch(`/platform-leads/${id}/reply`, {
    method: 'POST',
    body: JSON.stringify({ text }),
  });
}

// Archivar / desarchivar (se guarda pero se oculta del listado activo).
export async function archivePlatformLead(id) {
  return apiFetch(`/platform-leads/${id}/archive`, { method: 'POST' });
}

export async function unarchivePlatformLead(id) {
  return apiFetch(`/platform-leads/${id}/unarchive`, { method: 'POST' });
}

// Eliminar definitivamente el prospecto y su conversación.
export async function deletePlatformLead(id) {
  return apiFetch(`/platform-leads/${id}`, { method: 'DELETE' });
}

// Prueba el bot end-to-end sin WhatsApp (lo usa el simulador del panel).
export async function simulatePlatformLead(dto) {
  return apiFetch('/platform-leads/simulate', {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}
