import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { within } from '@testing-library/react';
import {
  installApi, on, list, resetBehavior, renderPage, settle, screen, click, button, waitForCall, fireEvent, money,
} from '@/test/behaviorHarness';
import ServicePerformanceModal from '../servicePerformanceModal';

vi.mock('@/context/authContext', async () => (await import('@/test/behaviorHarness')).mocks.authContext());
vi.mock('@/context/toastContext', async () => (await import('@/test/behaviorHarness')).mocks.toastContext());
vi.mock('next/navigation', async () => (await import('@/test/behaviorHarness')).mocks.navigation());
vi.mock('next/link', async () => (await import('@/test/behaviorHarness')).mocks.link());


const DAY_DETAIL = {
  success: true,
  data: {
    date: '2026-11-24', localId: 99, userId: 50, userName: 'CARLOS BARBERO',
    totals: { count: 2, total: 55000, servicesTotal: 40000, productsTotal: 15000, servicesCommission: 18000, productsCommission: 1500 },
    sales: [
      { id: 1, code: 'V-001', time: '2026-11-24T14:30:00.000Z', paymentMethod: 'EFECTIVO', paymentStatus: 'PAGADA', noCommission: false, total: 25000,
        customer: { id: 7, name: 'ANA PÉREZ', document: '123', phone: '3001234567' },
        services: [{ name: 'Corte', price: 25000, quantity: 1, subtotal: 25000, commission: 11250 }], products: [] },
      { id: 2, code: 'V-002', time: '2026-11-24T16:15:00.000Z', paymentMethod: 'TRANSFERENCIA', paymentStatus: 'PAGADA', noCommission: false, total: 30000,
        customer: null,
        services: [{ name: 'Corte + barba', price: 15000, quantity: 1, subtotal: 15000, commission: 6750 }],
        products: [{ name: 'Cera', price: 15000, quantity: 1, subtotal: 15000, commission: 1500, earnsCommission: true }] },
    ],
  },
};

const REPORT = {
  success: true,
  globalTotal: 75000,
  paymentBreakdown: { EFECTIVO: 75000 },
  commissionRate: 0.45,
  data: {
    'CARLOS BARBERO': {
      userId: 50, serviceRate: 45, productRate: 10, ratesConfigured: true,
      services: { Corte: { price: 20000, count: 2, total: 40000, commission: 18000 } },
      products: { Cera: { count: 1, total: 15000, commission: 1500, earnsCommission: true } },
      daily: {
        '2026-11-24': { servicesTotal: 40000, servicesCommission: 18000, servicesCount: 2, productsTotal: 15000, productsCommission: 1500, productsCount: 1, total: 55000 },
        '2026-11-25': { servicesTotal: 20000, servicesCommission: 9000, servicesCount: 1, productsTotal: 0, productsCommission: 0, productsCount: 0, total: 20000 },
      },
      totals: { servicesTotal: 60000, productsTotal: 15000, total: 75000, servicesCommission: 27000, productsCommission: 1500, commission: 28500, charges: 0, netCommission: 27000 },
      chargesList: [],
    },
  },
};

function api() {
  return installApi([
    on('GET', /^\/locals$/, list([{ id: 99, name: 'Sede Centro' }])),
    on('POST', /^\/sales\/reports\/service-performance$/, REPORT),
    on('POST', /^\/sales\/reports\/service-performance\/day$/, DAY_DETAIL),
  ]);
}

async function runReport(apiMock) {
  await renderPage(<ServicePerformanceModal onClose={() => {}} />);
  await waitForCall(apiMock, 'GET', /^\/locals$/);
  const dates = document.querySelectorAll('input[type="date"]');
  fireEvent.change(dates[0], { target: { value: '2026-11-24' } });
  fireEvent.change(dates[1], { target: { value: '2026-11-26' } });
  fireEvent.change(document.querySelector('select'), { target: { value: '99' } });
  await settle();
  await click(button('Generar reporte'));
  await waitForCall(apiMock, 'POST', /^\/sales\/reports\/service-performance$/);
}

describe('Reporte Ventas y servicios (por persona y por día)', () => {
  let apiMock;
  beforeEach(() => {
    resetBehavior({ type: 'BARBERIA' });
    apiMock = api();
  });
  afterEach(() => vi.restoreAllMocks());

  it('muestra el resumen general por persona, sin las fechas de pago (sábado / del 3 al 2)', async () => {
    await runReport(apiMock);

    expect(await screen.findByText('CARLOS BARBERO')).toBeInTheDocument();
    expect(screen.getByText('A pagar — cortes')).toBeInTheDocument();
    expect(screen.getByText('A pagar — productos')).toBeInTheDocument();
    // Las fechas de pago quedaron fuera.
    expect(screen.queryByText(/se paga el sábado/i)).toBeNull();
    expect(screen.queryByText(/del 3 al 2/i)).toBeNull();
    expect(screen.queryByText(/A pagar mensual/i)).toBeNull();
  });

  it('con "Ver detalle por día" muestra cuánto hizo la persona cada día', async () => {
    await runReport(apiMock);

    // El detalle por día está colapsado al inicio.
    expect(screen.queryByText('24/11', { exact: false })).toBeNull();
    await click(screen.getByRole('button', { name: /Ver detalle por día/ }));
    // Ahora aparecen los dos días con sus totales y comisiones.
    // Se muestran TODOS los días del rango, incluido el 26 (sin ventas).
    expect(await screen.findByText('mar 24/11')).toBeInTheDocument();
    expect(screen.getByText('mié 25/11')).toBeInTheDocument();
    expect(screen.getByText('jue 26/11')).toBeInTheDocument();
    expect(screen.getByText('Sin ventas')).toBeInTheDocument(); // el día 26, en cero
    expect(screen.getByText('2 cortes · 1 productos')).toBeInTheDocument();
    expect(screen.getAllByText(money(55000)).length).toBeGreaterThan(0); // total del día 24
    expect(screen.getAllByText(money(18000)).length).toBeGreaterThan(0); // comisión cortes del día 24
    // Total del periodo (suma de los días) visible al pie.
    expect(screen.getByText('Total del periodo')).toBeInTheDocument();
    expect(screen.getAllByText(money(75000)).length).toBeGreaterThan(0);
  });

  it('al presionar un día con ventas abre el modal con hora, cliente y detalle', async () => {
    await renderPage(<ServicePerformanceModal onClose={() => {}} />);
    await waitForCall(apiMock, 'GET', /^\/locals$/);
    const dates = document.querySelectorAll('input[type="date"]');
    fireEvent.change(dates[0], { target: { value: '2026-11-24' } });
    fireEvent.change(dates[1], { target: { value: '2026-11-26' } });
    fireEvent.change(document.querySelector('select'), { target: { value: '99' } });
    await settle();
    await click(button('Generar reporte'));
    await waitForCall(apiMock, 'POST', /^\/sales\/reports\/service-performance$/);
    await click(screen.getByRole('button', { name: /Ver detalle por día/ }));

    // El día 24 (con ventas) es clicable; el 26 (sin ventas) no.
    await click(screen.getByText('mar 24/11'));
    const call = await waitForCall(apiMock, 'POST', /^\/sales\/reports\/service-performance\/day$/);
    expect(call.body).toEqual({ date: '2026-11-24', localId: 99, userId: 50 });

    // El modal del día muestra hora, cliente, servicio y venta.
    const modal = (await screen.findByText('Detalle del día')).closest('.fixed');
    expect(within(modal).getByText('V-001')).toBeInTheDocument();
    expect(within(modal).getByText(/ANA PÉREZ/)).toBeInTheDocument();
    expect(within(modal).getByText('Corte')).toBeInTheDocument();
    expect(within(modal).getByText('Cera')).toBeInTheDocument();
    expect(within(modal).getByText('Consumidor final')).toBeInTheDocument(); // venta sin cliente
    expect(within(modal).getAllByText(money(25000)).length).toBeGreaterThan(0);
  });

  it('un día sin ventas no es clicable (no abre modal)', async () => {
    await renderPage(<ServicePerformanceModal onClose={() => {}} />);
    await waitForCall(apiMock, 'GET', /^\/locals$/);
    const dates = document.querySelectorAll('input[type="date"]');
    fireEvent.change(dates[0], { target: { value: '2026-11-24' } });
    fireEvent.change(dates[1], { target: { value: '2026-11-26' } });
    fireEvent.change(document.querySelector('select'), { target: { value: '99' } });
    await settle();
    await click(button('Generar reporte'));
    await waitForCall(apiMock, 'POST', /^\/sales\/reports\/service-performance$/);
    await click(screen.getByRole('button', { name: /Ver detalle por día/ }));
    await click(screen.getByText('jue 26/11'));
    await settle();
    expect(apiMock.count('POST', /^\/sales\/reports\/service-performance\/day$/)).toBe(0);
  });
});
