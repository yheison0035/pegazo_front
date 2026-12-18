import { renderHook, waitFor, act } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';

// Mock de los getters que usan los checks de prerequisitos.
vi.mock('@/lib/api/routes/locals', () => ({ getLocals: vi.fn() }));
vi.mock('@/lib/api/routes/services', () => ({ getServices: vi.fn() }));
vi.mock('@/lib/api/routes/inventory', () => ({ getProducts: vi.fn() }));
vi.mock('@/lib/api/routes/sales', () => ({ getSales: vi.fn() }));

import { getLocals } from '@/lib/api/routes/locals';
import { getServices } from '@/lib/api/routes/services';
import { getProducts } from '@/lib/api/routes/inventory';
import { getSales } from '@/lib/api/routes/sales';
import useModulePrereqs from './useModulePrereqs';
import {
  prereqsForModule,
  resolveModulePrereqs,
  MODULE_PREREQS,
} from '@/config/modulePrereqs';

const empty = { data: [] };
const one = { data: [{ id: 1 }] };

beforeEach(() => {
  vi.clearAllMocks();
});

describe('config · prereqsForModule', () => {
  it('mapea los módulos que exigen sede/servicio y no otros', () => {
    expect(MODULE_PREREQS.sales).toEqual(['locals']);
    expect(MODULE_PREREQS.cartera).toEqual(['locals']);
    expect(MODULE_PREREQS.appointments).toEqual(['locals', 'services']);
    // Un módulo sin prerequisitos no está en el mapa.
    expect(prereqsForModule('customers')).toEqual([]);
    // Los recursos traen ruta y CTA para guiar al usuario.
    const [local] = prereqsForModule('sales');
    expect(local.route).toBe('/dashboard/locals');
    expect(local.cta).toBeTruthy();
  });

  it('distingue modo duro (bloquea) de suave (recomienda) y sin prereqs', () => {
    expect(resolveModulePrereqs('sales').mode).toBe('hard');
    expect(resolveModulePrereqs('categories').mode).toBe('soft');
    expect(resolveModulePrereqs('customers').mode).toBe(null);
    // Categorías (suave) igual expone el recurso para la guía.
    expect(prereqsForModule('categories').map((r) => r.key)).toEqual(['locals']);
  });
});

describe('useModulePrereqs', () => {
  it('módulo sin prerequisitos: no bloquea', async () => {
    const { result } = renderHook(() => useModulePrereqs('customers'));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.hasPrereqs).toBe(false);
    expect(result.current.allDone).toBe(false);
    expect(result.current.missing).toEqual([]);
  });

  it('ventas sin sede: marca "locals" como faltante y no está completo', async () => {
    getLocals.mockResolvedValue(empty);
    const { result } = renderHook(() => useModulePrereqs('sales'));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.hasPrereqs).toBe(true);
    expect(result.current.missing.map((m) => m.key)).toEqual(['locals']);
    expect(result.current.allDone).toBe(false);
  });

  it('ventas con sede: todo completo, no bloquea', async () => {
    getLocals.mockResolvedValue(one);
    const { result } = renderHook(() => useModulePrereqs('sales'));
    await waitFor(() => expect(result.current.allDone).toBe(true));
    expect(result.current.missing).toEqual([]);
  });

  it('citas con sede pero sin servicio: solo falta "services"', async () => {
    getLocals.mockResolvedValue(one);
    getServices.mockResolvedValue(empty);
    const { result } = renderHook(() => useModulePrereqs('appointments'));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.missing.map((m) => m.key)).toEqual(['services']);
    expect(result.current.doneCount).toBe(1);
    expect(result.current.total).toBe(2);
  });

  it('ante error de red no bloquea (da el prereq por cumplido)', async () => {
    getLocals.mockRejectedValue(new Error('offline'));
    const { result } = renderHook(() => useModulePrereqs('sales'));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.missing).toEqual([]);
    expect(result.current.allDone).toBe(true);
  });

  it('compras sin sede ni productos: faltan ambos (sede e inventario)', async () => {
    getLocals.mockResolvedValue(empty);
    getProducts.mockResolvedValue(empty);
    const { result } = renderHook(() => useModulePrereqs('purchases'));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.missing.map((m) => m.key)).toEqual([
      'locals',
      'inventory',
    ]);
  });

  it('compras con sede y productos: todo completo', async () => {
    getLocals.mockResolvedValue(one);
    getProducts.mockResolvedValue(one);
    const { result } = renderHook(() => useModulePrereqs('purchases'));
    await waitFor(() => expect(result.current.allDone).toBe(true));
  });

  it('devoluciones sin ventas: falta una venta registrada', async () => {
    getSales.mockResolvedValue(empty);
    const { result } = renderHook(() => useModulePrereqs('returns'));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.missing.map((m) => m.key)).toEqual(['sales']);
  });

  it('categorías (guía suave): sin sede recomienda, con sede se completa', async () => {
    getLocals.mockResolvedValue(empty);
    const { result, rerender } = renderHook(() => useModulePrereqs('categories'));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.mode).toBe('soft');
    expect(result.current.missing.map((m) => m.key)).toEqual(['locals']);

    getLocals.mockResolvedValue(one);
    await act(async () => {
      await result.current.refetch();
    });
    rerender();
    await waitFor(() => expect(result.current.allDone).toBe(true));
  });
});
