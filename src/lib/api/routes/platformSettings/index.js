import apiFetch from '../../auth/client';

// Ajustes generales de la plataforma (solo SUPER_PLATFORM_ADMIN).
export async function getPlatformSettings() {
  return apiFetch('/platform-settings/settings');
}

export async function updatePlatformSettings(dto) {
  return apiFetch('/platform-settings/settings', {
    method: 'PUT',
    body: JSON.stringify(dto),
  });
}
