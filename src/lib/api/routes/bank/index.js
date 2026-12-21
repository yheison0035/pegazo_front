import apiFetch from '../../auth/client';

export async function getBankStatus(localId) {
  const qs = localId ? `?localId=${Number(localId)}` : '';
  return apiFetch(`/bank/status${qs}`);
}
// Estado de salud del canal (recibiendo / sin recibir hace X / roto / nunca).
export async function getBankHealth(localId) {
  const qs = localId ? `?localId=${Number(localId)}` : '';
  return apiFetch(`/bank/health${qs}`);
}
export async function enableBank(dto = {}) {
  return apiFetch('/bank/enable', {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}
export async function setBankConfig(dto = {}) {
  return apiFetch('/bank/config', {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
}
export async function disableBank(localId) {
  return apiFetch('/bank/disable', {
    method: 'POST',
    body: JSON.stringify(localId ? { localId: Number(localId) } : {}),
  });
}
export async function regenerateBankToken(localId) {
  return apiFetch('/bank/regenerate', {
    method: 'POST',
    body: JSON.stringify(localId ? { localId: Number(localId) } : {}),
  });
}
export async function testBankDeposit() {
  return apiFetch('/bank/test', { method: 'POST' });
}
// Verificación real del enlace: ¿llegó una consignación (no la de prueba) con
// el token actual después de `since` (milisegundos)? El asistente lo consulta
// en bucle tras pedir una transferencia de prueba.
export async function verifyBank(since, localId) {
  const qs = new URLSearchParams({
    since: String(since),
    ...(localId ? { localId: String(Number(localId)) } : {}),
  }).toString();
  return apiFetch(`/bank/verify?${qs}`);
}
export async function getBankDeposits(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return apiFetch(`/bank/deposits${qs ? `?${qs}` : ''}`);
}
export async function getPendingBankDeposits() {
  return apiFetch('/bank/deposits/pending');
}
export async function markBankDepositSeen(id) {
  return apiFetch(`/bank/deposits/${id}/seen`, { method: 'PATCH' });
}
export async function markAllBankSeen() {
  return apiFetch('/bank/deposits/seen-all', { method: 'PATCH' });
}
export async function deleteBankDeposit(id) {
  return apiFetch(`/bank/deposits/${id}`, { method: 'DELETE' });
}
export async function clearBankDeposits() {
  return apiFetch('/bank/deposits/all', { method: 'DELETE' });
}
// SOLO plataforma: enlaces desactualizados (ayudantes que envían a un token viejo).
export async function getBankInvalidHits() {
  return apiFetch('/bank/platform/invalid-hits');
}
