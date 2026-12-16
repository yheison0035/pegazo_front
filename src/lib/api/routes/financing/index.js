import apiFetch from '../../auth/client';

// Entidades de financiación (ADDI, Sistecrédito, Brilla…). Las ventas cobradas
// con un método de comportamiento FINANCIERA quedan "por desembolsar": el dinero
// lo gira la entidad días después, menos su comisión.

// Desembolsos pendientes (ventas financiadas sin girar aún) + totales por entidad.
export async function getPendingDisbursements() {
  return apiFetch('/financing/disbursements/pending');
}

// Historial de desembolsos ya registrados.
export async function getDisbursementHistory(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.append(k, v);
  });
  const q = qs.toString();
  return apiFetch(`/financing/disbursements/history${q ? `?${q}` : ''}`);
}

// Registrar el desembolso de una venta: { commission | netAmount, method, paidAt, reference }.
export async function registerDisbursement(saleId, dto) {
  return apiFetch(`/financing/disbursements/${saleId}`, {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}
