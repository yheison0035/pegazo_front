import apiFetch from '../../auth/client';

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

// Prueba el bot end-to-end sin WhatsApp (lo usa el simulador del panel).
export async function simulatePlatformLead(dto) {
  return apiFetch('/platform-leads/simulate', {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}
