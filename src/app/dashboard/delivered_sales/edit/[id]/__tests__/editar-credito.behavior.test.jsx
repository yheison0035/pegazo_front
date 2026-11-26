import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  installApi, on, ok, baseRoutes, resetBehavior, renderPage, settle, screen, waitForCall, money,
} from '@/test/behaviorHarness';
import EditDeliveredSales from '../page';

vi.mock('@/context/authContext', async () => (await import('@/test/behaviorHarness')).mocks.authContext());
vi.mock('@/context/toastContext', async () => (await import('@/test/behaviorHarness')).mocks.toastContext());
vi.mock('next/navigation', async () => (await import('@/test/behaviorHarness')).mocks.navigation());
vi.mock('next/link', async () => (await import('@/test/behaviorHarness')).mocks.link());
vi.mock('@/hooks/useLiveRefresh', () => ({ default: () => {} }));
vi.mock('@/lib/realtime', () => ({ subscribeRealtime: () => () => {} }));

// Venta FIADA por cuotas (lo que el backend devuelve en GET /sales/:id).
const CREDIT_SALE = {
  id: 1,
  code: 'V-100',
  paymentMethod: 'CREDITO',
  paymentStatus: 'FIADO',
  saleDate: '2026-11-20T15:00:00.000Z',
  dueDate: '2026-12-15T00:00:00.000Z',
  creditInstallmentsCount: 6,
  creditFrequency: 'QUINCENAL',
  creditInterestPercent: '10',
  creditDownPayment: 50000,
  creditStartDate: '2026-12-01T00:00:00.000Z',
  notes: 'Cliente frecuente',
  userId: 1,
  localId: 1,
  customer: { id: 1, name: 'ANA PÉREZ', document: '1001', phone: '3001234567' },
  items: [
    {
      type: 'product',
      inventoryVariantId: 5,
      serviceId: null,
      name: 'CAMISETA BÁSICA',
      color: 'ÚNICO',
      price: 25000,
      quantity: 2,
      discount: 0,
      stock: 10,
      trackStock: true,
    },
  ],
};

function editApi(sale = CREDIT_SALE) {
  return installApi([
    on('GET', /^\/sales\/1$/, { success: true, data: sale }),
    on('PUT', /^\/sales\/1$/, ok({ id: 1 })),
    on('PATCH', /^\/sales\/1$/, ok({ id: 1 })),
    ...baseRoutes(),
  ]);
}

async function openEdit(api) {
  await renderPage(<EditDeliveredSales />);
  await waitForCall(api, 'GET', /^\/sales\/1$/);
  await settle();
}

describe('Editar venta a crédito (fiado) · carga de datos', () => {
  let api;
  beforeEach(() => {
    resetBehavior(); // tipo por defecto (aplica a cualquier negocio)
    api = editApi();
  });
  afterEach(() => vi.restoreAllMocks());

  it('carga el cliente, el ítem y TODO el plan de crédito', async () => {
    await openEdit(api);

    // Cliente e ítem.
    expect(await screen.findByText('ANA PÉREZ')).toBeInTheDocument();
    expect(screen.getByText('CAMISETA BÁSICA')).toBeInTheDocument();

    // La sección de crédito aparece (método = CREDITO) y carga sus valores.
    expect(screen.getByText('Plan de crédito')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Ej: 6')).toHaveValue('6');
    // Frecuencia quincenal.
    const freq = [...document.querySelectorAll('select')].find((s) => s.value === 'QUINCENAL');
    expect(freq).toBeTruthy();
    // Cuota inicial 50.000 e interés 10.
    expect(screen.getByDisplayValue(money(50000))).toBeInTheDocument();
    expect(screen.getByDisplayValue('10')).toBeInTheDocument();
    // Fecha de la primera cuota.
    expect(screen.getByDisplayValue('2026-12-01')).toBeInTheDocument();
  });

  it('un fiado SIMPLE (sin cuotas) carga su fecha de vencimiento', async () => {
    api = editApi({
      ...CREDIT_SALE,
      creditInstallmentsCount: null,
      creditFrequency: null,
      creditInterestPercent: null,
      creditDownPayment: null,
      creditStartDate: null,
      dueDate: '2026-12-20T00:00:00.000Z',
    });
    await openEdit(api);
    expect(await screen.findByText('ANA PÉREZ')).toBeInTheDocument();
    // Sin cuotas no se arma el plan; se ve la fecha de vencimiento del fiado.
    expect(screen.getByDisplayValue('2026-12-20')).toBeInTheDocument();
  });
});
