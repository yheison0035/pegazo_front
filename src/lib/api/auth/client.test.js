// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// apiFetch: manejo centralizado del 402 de facturación. Un 402
// REGISTRATION_PENDING (negocio auto-registrado que intenta escribir sin pagar)
// abre el chat de soporte interno prellenado; un SUBSCRIPTION_OVERDUE solo lanza
// el error (el PaymentWall ya cubre el CRM).

const openSupportChat = vi.fn();
vi.mock('@/lib/support', () => ({
  openSupportChat: (...a) => openSupportChat(...a),
  ACTIVATION_PREFILL: 'PREFILL_ACTIVACION',
}));
vi.mock('@/lib/planUpgrade', () => ({ openPlanUpgrade: vi.fn() }));

const emitToast = vi.fn();
const suppressNextErrorToast = vi.fn();
vi.mock('@/lib/toastBus', () => ({
  emitToast: (...a) => emitToast(...a),
  suppressNextErrorToast: (...a) => suppressNextErrorToast(...a),
}));

import apiFetch from './client';

function mockFetch(status, body) {
  global.fetch = vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify(body),
  });
}

describe('apiFetch · 402 de facturación', () => {
  beforeEach(() => {
    openSupportChat.mockClear();
    emitToast.mockClear();
    suppressNextErrorToast.mockClear();
    const store = {};
    global.localStorage = {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => {
        store[k] = String(v);
      },
      removeItem: (k) => {
        delete store[k];
      },
    };
  });
  afterEach(() => vi.restoreAllMocks());

  it('REGISTRATION_PENDING muestra aviso informativo (no error), abre el chat y suprime el toast de error', async () => {
    mockFetch(402, { error: 'REGISTRATION_PENDING', message: 'Activa tu negocio' });
    await expect(apiFetch('/customers', { method: 'POST', body: '{}' })).rejects.toThrow(
      /Activa tu negocio/
    );
    expect(openSupportChat).toHaveBeenCalledTimes(1);
    expect(openSupportChat).toHaveBeenCalledWith('PREFILL_ACTIVACION');
    // Aviso INFORMATIVO (nunca un toast de error).
    expect(emitToast).toHaveBeenCalledTimes(1);
    expect(emitToast.mock.calls[0][0]).toMatchObject({ type: 'info' });
    // Y se suprime el toast rojo que la pantalla dispararía encima.
    expect(suppressNextErrorToast).toHaveBeenCalledTimes(1);
  });

  it('SUBSCRIPTION_OVERDUE NO abre el chat (lo cubre el PaymentWall) pero avisa como warning, no error', async () => {
    mockFetch(402, { error: 'SUBSCRIPTION_OVERDUE', message: 'Pago vencido' });
    await expect(apiFetch('/customers', { method: 'POST', body: '{}' })).rejects.toThrow(
      /Pago vencido/
    );
    expect(openSupportChat).not.toHaveBeenCalled();
    expect(emitToast).toHaveBeenCalledTimes(1);
    expect(emitToast.mock.calls[0][0]).toMatchObject({ type: 'warning' });
    expect(suppressNextErrorToast).toHaveBeenCalledTimes(1);
  });

  it('un GET exitoso no toca el chat', async () => {
    mockFetch(200, { ok: true });
    await expect(apiFetch('/customers')).resolves.toEqual({ ok: true });
    expect(openSupportChat).not.toHaveBeenCalled();
  });
});
