import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

// PlanWall ahora es un BANNER no bloqueante: no cubre el CRM. Aparece solo para
// empresas auto-registradas sin pago vigente y su CTA abre el chat de soporte
// interno (evento pegazo-open-support) prellenado pidiendo los datos del pago.

let authValue;
vi.mock('@/context/authContext', () => ({
  useAuth: () => authValue,
}));

import PlanWall from './PlanWall';
import { SUPPORT_OPEN_EVENT } from '@/lib/support';

const futuro = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString();
const pasado = new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString();

describe('PlanWall · banner de activación', () => {
  beforeEach(() => {
    authValue = { usuario: null, logout: vi.fn() };
  });
  afterEach(() => vi.restoreAllMocks());

  it('no aparece sin perfil completo (shape de login sin selfRegistered)', () => {
    authValue = {
      usuario: { role: 'ADMIN', company: { name: 'X', paidUntil: null } },
      logout: vi.fn(),
    };
    const { container } = render(<PlanWall />);
    expect(container.firstChild).toBeNull();
  });

  it('no aparece para la plataforma (SUPER_PLATFORM_ADMIN)', () => {
    authValue = {
      usuario: {
        role: 'SUPER_PLATFORM_ADMIN',
        company: { name: 'X', selfRegistered: true, paidUntil: null },
      },
      logout: vi.fn(),
    };
    const { container } = render(<PlanWall />);
    expect(container.firstChild).toBeNull();
  });

  it('no aparece con días gratis vigentes (paidUntil futuro)', () => {
    authValue = {
      usuario: {
        role: 'ADMIN',
        company: { name: 'X', selfRegistered: true, paidUntil: futuro },
      },
      logout: vi.fn(),
    };
    const { container } = render(<PlanWall />);
    expect(container.firstChild).toBeNull();
  });

  it('no aparece para empresa gestionada (selfRegistered false)', () => {
    authValue = {
      usuario: {
        role: 'ADMIN',
        company: { name: 'X', selfRegistered: false, paidUntil: pasado },
      },
      logout: vi.fn(),
    };
    const { container } = render(<PlanWall />);
    expect(container.firstChild).toBeNull();
  });

  it('aparece para auto-registrada sin pago y abre el chat de soporte prellenado', () => {
    authValue = {
      usuario: {
        role: 'ADMIN',
        company: { name: 'Pizzería Nona', selfRegistered: true, paidUntil: pasado },
      },
      logout: vi.fn(),
    };
    render(<PlanWall />);
    // El banner se ve (deja el CRM visible detrás).
    expect(screen.getByText(/CRM ya está armado/i)).toBeTruthy();

    const handler = vi.fn();
    window.addEventListener(SUPPORT_OPEN_EVENT, handler);
    fireEvent.click(screen.getByRole('button', { name: /Activar mi negocio/i }));
    window.removeEventListener(SUPPORT_OPEN_EVENT, handler);

    expect(handler).toHaveBeenCalledTimes(1);
    const detail = handler.mock.calls[0][0].detail;
    expect(detail.text).toMatch(/activar mi negocio/i);
    expect(detail.text).toMatch(/Pizzería Nona/);
    expect(detail.text).toMatch(/datos para realizar el pago/i);
  });

  it('el botón "Cerrar sesión" llama a logout', () => {
    const logout = vi.fn();
    authValue = {
      usuario: {
        role: 'ADMIN',
        company: { name: 'X', selfRegistered: true, paidUntil: pasado },
      },
      logout,
    };
    render(<PlanWall />);
    fireEvent.click(screen.getByRole('button', { name: /Cerrar sesión/i }));
    expect(logout).toHaveBeenCalled();
  });
});
