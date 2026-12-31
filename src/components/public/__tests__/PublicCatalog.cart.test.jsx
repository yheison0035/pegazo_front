import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  render,
  screen,
  fireEvent,
  waitFor,
  cleanup,
} from '@testing-library/react';
import { installBrowserStubs } from '@/test/pageHarness';

// El catálogo público pide los grupos de productos al backend: lo mockeamos
// para controlar un producto en stock.
const getPublicCatalog = vi.fn();
vi.mock('@/lib/api/routes/inventory', () => ({
  getPublicCatalog: (...a) => getPublicCatalog(...a),
}));

import PublicCatalog from '../PublicCatalog';

const SLUG = 'tienda-demo';
const STORAGE_KEY = `pegazo_catalog_cart:${SLUG}`;

const CATALOG = [
  {
    id: 10,
    name: 'Categoría',
    products: [
      {
        id: 101,
        name: 'PELUCHE OSO',
        price: 25000,
        image: null,
        images: [],
        description: '',
        available: true,
        trackStock: true,
        stock: 5,
      },
    ],
  },
];

async function renderCatalog() {
  const utils = render(<PublicCatalog slug={SLUG} config={{ name: 'MAY LOVE' }} />);
  // Esperamos a que el producto esté pintado (su nombre aparece en ambos casos:
  // con carrito vacío o ya rehidratado).
  await screen.findByText('PELUCHE OSO');
  return utils;
}

describe('Catálogo público · carrito persistente', () => {
  beforeEach(() => {
    installBrowserStubs();
    localStorage.clear();
    getPublicCatalog.mockResolvedValue({ data: CATALOG });
  });
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('guarda el carrito en localStorage al agregar un producto', async () => {
    await renderCatalog();
    fireEvent.click(screen.getByText('Agregar'));

    await waitFor(() => {
      const raw = localStorage.getItem(STORAGE_KEY);
      expect(raw).toBeTruthy();
      expect(JSON.parse(raw)['101']).toMatchObject({ id: 101, qty: 1 });
    });
    // La insignia del carrito muestra 1 ítem.
    expect(screen.getByLabelText('Ver pedido').textContent).toContain('1');
  });

  it('restaura el carrito al recargar (nuevo montaje) sin perder los productos', async () => {
    // Simula una recarga: el carrito ya estaba guardado de una visita previa.
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        101: { id: 101, name: 'PELUCHE OSO', price: 25000, image: null, qty: 2, cap: 5 },
      }),
    );

    await renderCatalog();

    // El carrito se rehidrata: la insignia muestra 2 y el producto ya no ofrece
    // "Agregar" sino el control de cantidad.
    await waitFor(() => {
      expect(screen.getByLabelText('Ver pedido').textContent).toContain('2');
    });
    expect(screen.queryByText('Agregar')).toBeNull();
    // Y sigue guardado (no se borró con el estado inicial vacío).
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY))['101'].qty).toBe(2);
  });

  it('producto con colores: elegir un color agrega esa variante con su color', async () => {
    getPublicCatalog.mockResolvedValue({
      data: [
        {
          id: 10,
          title: 'Categoría',
          products: [
            {
              id: 201,
              name: 'PELUCHE OSO',
              price: 25000,
              image: null,
              images: [],
              description: '',
              available: true,
              trackStock: true,
              stock: 8,
              variants: [
                { id: 2011, color: 'ROJO', size: null, stock: 5 },
                { id: 2012, color: 'AZUL', size: null, stock: 3 },
              ],
            },
          ],
        },
      ],
    });
    render(<PublicCatalog slug={SLUG} config={{ name: 'MAY LOVE' }} />);
    await screen.findByText('PELUCHE OSO');

    // Se muestran los chips de color.
    expect(screen.getByText('ROJO')).toBeTruthy();
    fireEvent.click(screen.getByText('AZUL'));
    fireEvent.click(screen.getByText('Agregar'));

    await waitFor(() => {
      const cart = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      expect(cart['201:2012']).toMatchObject({
        id: 201,
        variantId: 2012,
        color: 'AZUL',
        qty: 1,
      });
    });
  });
});
