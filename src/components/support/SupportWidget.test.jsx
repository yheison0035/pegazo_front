import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';

// SupportWidget: el chat de soporte. Verifica que (1) el prellenado del evento
// pegazo-open-support solo carga la caja si esta vacia (no pisa lo escrito ni se
// re-inyecta), y (2) al enviar se limpia la caja (el texto no reaparece).

vi.mock('@/context/authContext', () => ({
  useAuth: () => ({
    usuario: { id: 1, name: 'Dueno', role: 'SUPER_ADMIN', company: { id: 9 } },
  }),
}));
vi.mock('@/lib/support/access', () => ({ canUseSupportChat: () => true }));
vi.mock('@/lib/imaging/formatImage', () => ({ formatImageFile: async (f) => f }));
vi.mock('@/components/ui/ImageLightbox', () => ({ default: () => null }));

const sendSupportMessage = vi.fn(async () => ({}));
vi.mock('@/lib/api/routes/support', () => ({
  getSupportThread: async () => ({ data: [] }),
  getSupportUnread: async () => ({ data: { count: 0 } }),
  sendSupportMessage: (...a) => sendSupportMessage(...a),
  uploadSupportImage: async () => ({ data: { url: 'x' } }),
}));

import SupportWidget from './SupportWidget';

function openWith(text) {
  act(() => {
    window.dispatchEvent(
      new CustomEvent('pegazo-open-support', { detail: { text } }),
    );
  });
}

describe('SupportWidget', () => {
  beforeEach(() => {
    sendSupportMessage.mockClear();
    // jsdom no implementa scrollIntoView (lo usa el auto-scroll del hilo).
    Element.prototype.scrollIntoView = vi.fn();
  });
  afterEach(() => vi.restoreAllMocks());

  it('precarga el mensaje al abrir solo si la caja esta vacia', () => {
    render(<SupportWidget />);
    openWith('Mensaje de activacion');
    const box = screen.getByPlaceholderText(/Escribe tu mensaje/i);
    expect(box.value).toBe('Mensaje de activacion');

    // Un segundo evento (p. ej. otro 402) NO debe pisar lo que ya hay.
    openWith('Otro distinto');
    expect(box.value).toBe('Mensaje de activacion');
  });

  it('al enviar, la caja queda vacia (el texto no reaparece)', async () => {
    render(<SupportWidget />);
    openWith('Hola, quiero activar mi negocio');
    const box = screen.getByPlaceholderText(/Escribe tu mensaje/i);
    expect(box.value).toBe('Hola, quiero activar mi negocio');

    // Enviar con Enter (mas robusto que localizar el boton por icono).
    await act(async () => {
      fireEvent.keyDown(box, { key: 'Enter', shiftKey: false });
    });

    await waitFor(() => expect(sendSupportMessage).toHaveBeenCalledTimes(1));
    expect(sendSupportMessage).toHaveBeenCalledWith(
      'Hola, quiero activar mi negocio',
      undefined,
    );
    await waitFor(() => expect(box.value).toBe(''));
  });
});
