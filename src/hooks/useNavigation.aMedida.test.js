// Regresión del MODO A MEDIDA de useNavigation (empresa con `enabledModules`,
// p. ej. el resultado del asistente de alta "arma tu CRM").
//
// Antes, el modo a medida usaba SOLO la lista manual + CORE y NO añadía los
// módulos siempre-disponibles ni los dependientes de flags (banco, catálogo
// web, tienda online, contabilidad). Estos tests fijan que el modo a medida
// recibe esos auto-añadidos POR IGUAL que el modo por vertical, y que sigue
// podando los módulos huérfanos.
import { describe, it, expect, vi, beforeEach } from 'vitest';

// useNavigation lee la empresa desde useAuth(); lo mockeamos con un estado
// mutable para probar distintas empresas. El hook es síncrono (no usa estado de
// React), así que se puede invocar como función normal.
const authState = { usuario: null };
vi.mock('@/context/authContext', () => ({
  useAuth: () => ({ usuario: authState.usuario }),
}));

import useNavigation from '@/hooks/useNavigation';

// Todas las claves de módulo presentes en el menú resultante (incluye los
// sub-ítems anidados de los acordeones de catálogo).
function menuKeys(sections) {
  const keys = new Set();
  for (const section of sections) {
    for (const item of section.items) {
      keys.add(item.href.split('/').pop());
      for (const child of item.children || []) {
        keys.add(child.href.split('/').pop());
      }
    }
  }
  return keys;
}

// Empresa a medida: `enabledModules` lleno = modo manual. role SUPER_ADMIN ve
// todo lo permitido por módulo.
function nav(company) {
  authState.usuario = {
    role: 'SUPER_ADMIN',
    company: { type: 'SERVICIOS', plan: 'ORBITA', enabledModules: [], ...company },
  };
  return menuKeys(useNavigation());
}

beforeEach(() => {
  authState.usuario = null;
});

describe('useNavigation — modo a medida (enabledModules)', () => {
  it('añade los siempre-disponibles (bank, settings) aunque no estén en enabledModules', () => {
    const keys = nav({ enabledModules: ['sales', 'customers'] });
    expect(keys.has('bank')).toBe(true); // ← el fix: antes no aparecía en modo a medida
    expect(keys.has('settings')).toBe(true);
    expect(keys.has('sales')).toBe(true);
    expect(keys.has('customers')).toBe(true);
  });

  it('poda los módulos huérfanos (returns sin sales se cae; loyalty con customers se queda)', () => {
    const keys = nav({ enabledModules: ['customers', 'loyalty', 'returns'] });
    expect(keys.has('loyalty')).toBe(true); // padre (customers) presente
    expect(keys.has('customers')).toBe(true);
    expect(keys.has('returns')).toBe(false); // huérfano: no hay sales
  });

  it('añade catálogo web y plan separe para negocio de productos (inventory+sales, sin citas)', () => {
    const keys = nav({ enabledModules: ['sales', 'inventory'] });
    expect(keys.has('catalog-web')).toBe(true);
    expect(keys.has('layaway')).toBe(true);
  });

  it('NO añade catálogo web si el negocio usa agenda de citas', () => {
    const keys = nav({ enabledModules: ['inventory', 'services', 'appointments'] });
    expect(keys.has('catalog-web')).toBe(false);
  });

  it('añade Tienda online + Pedidos solo con websiteEnabled + domain', () => {
    const conDominio = nav({
      enabledModules: ['sales', 'inventory'],
      websiteEnabled: true,
      domain: 'demo.com',
    });
    expect(conDominio.has('website')).toBe(true);
    expect(conDominio.has('orders')).toBe(true);

    const sinDominio = nav({
      enabledModules: ['sales', 'inventory'],
      websiteEnabled: true,
      domain: null,
    });
    expect(sinDominio.has('website')).toBe(false);
    expect(sinDominio.has('orders')).toBe(false);
  });

  it('añade Contabilidad cuando accountingEnabled (sin contador enlazado)', () => {
    const keys = nav({
      enabledModules: ['sales'],
      accountingEnabled: true,
      hasAccountant: false,
    });
    expect(keys.has('assets')).toBe(true);
  });

  it('modo vertical (sin enabledModules) no cambia: muestra el tipo + bank + settings', () => {
    const keys = nav({ type: 'SERVICIOS', enabledModules: [] });
    expect(keys.has('services')).toBe(true);
    expect(keys.has('appointments')).toBe(true);
    expect(keys.has('bank')).toBe(true);
    expect(keys.has('settings')).toBe(true);
  });
});
