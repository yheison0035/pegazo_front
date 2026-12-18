import {
  BuildingStorefrontIcon,
  WrenchScrewdriverIcon,
  CubeIcon,
  BanknotesIcon,
} from '@heroicons/react/24/outline';
import { getLocals } from '@/lib/api/routes/locals';
import { getServices } from '@/lib/api/routes/services';
import { getProducts } from '@/lib/api/routes/inventory';
import { getSales } from '@/lib/api/routes/sales';

// ─────────────────────────────────────────────────────────────────────────
// Prerequisitos de DATOS por módulo (guía de onboarding para clientes nuevos).
// Un "recurso" es algo que debe existir antes de poder cargar datos en ciertos
// módulos. Cada `check` resuelve a true si el negocio ya tiene al menos uno.
// Solo se listan prerequisitos que el BACKEND realmente exige, para que la guía
// sea fiel y no bloquee de más (ver MODULE_PREREQS abajo).
// ─────────────────────────────────────────────────────────────────────────
export const PREREQ_RESOURCES = {
  locals: {
    key: 'locals',
    label: 'una sede (local)',
    description:
      'La sede es la base: ventas, créditos, citas y servicios se registran en una sede.',
    route: '/dashboard/locals',
    cta: 'Crear mi primera sede',
    icon: BuildingStorefrontIcon,
    check: async () => {
      const r = await getLocals({ limit: 1 });
      return (r?.data?.length || 0) > 0;
    },
  },
  services: {
    key: 'services',
    label: 'un servicio',
    description:
      'Las citas se agendan sobre un servicio (corte, manicure, consulta...).',
    route: '/dashboard/services',
    cta: 'Crear un servicio',
    icon: WrenchScrewdriverIcon,
    check: async () => {
      const r = await getServices({ limit: 1 });
      return (r?.data?.length || 0) > 0;
    },
  },
  inventory: {
    key: 'inventory',
    label: 'un producto',
    description:
      'Compras y plan separe trabajan sobre productos de tu inventario.',
    route: '/dashboard/inventory',
    cta: 'Agregar un producto',
    icon: CubeIcon,
    check: async () => {
      const r = await getProducts({ limit: 1 });
      return (r?.data?.length || 0) > 0;
    },
  },
  sales: {
    key: 'sales',
    label: 'una venta registrada',
    description: 'Una devolución se hace sobre una venta ya realizada.',
    route: '/dashboard/sales',
    cta: 'Ir a realizar una venta',
    icon: BanknotesIcon,
    check: async () => {
      const r = await getSales({ limit: 1 });
      return (r?.data?.length || 0) > 0;
    },
  },
};

// Mapa módulo → prerequisitos (en orden). La clave del módulo es el último
// segmento de la ruta /dashboard/<key>. Fase 1: solo los módulos cuyo backend
// EXIGE una sede (o un servicio) para poder guardar.
export const MODULE_PREREQS = {
  // ── Fase 1 ──
  sales: ['locals'], // Realizar factura (POS): venta requiere sede
  cartera: ['locals'], // Créditos / cuentas por cobrar: venta a crédito requiere sede
  services: ['locals'], // Crear servicio requiere al menos una sede
  appointments: ['locals', 'services'], // Cita requiere sede y servicio
  // ── Fase 2 ──
  purchases: ['locals', 'inventory'], // Compra requiere sede y una variante de inventario
  layaway: ['locals', 'inventory'], // Plan separe: venta sobre productos
  returns: ['sales'], // Devolución requiere una venta existente
  memberships: ['locals'], // Membresía requiere sede
  supplies: ['locals'], // Insumo requiere sede
  quotes: ['locals'], // Cotización requiere sede
  expenses: ['locals'], // Gasto requiere sede
  payables: ['locals'], // Cuentas por pagar requiere sede
};

// Prerequisitos SUAVES (guía, no bloqueo): el backend NO los exige, pero ayudan
// al orden para un cliente nuevo. Se muestran como recomendación con opción de
// "continuar de todos modos". Si un módulo está en MODULE_PREREQS (duro), ese
// manda sobre el suave.
export const MODULE_SOFT_PREREQS = {
  categories: ['locals'], // Recomendado: crear una sede antes de categorizar
};

// Resuelve los prerequisitos de un módulo: modo 'hard' (bloquea) o 'soft'
// (recomienda). El duro tiene prioridad sobre el suave.
export function resolveModulePrereqs(moduleKey) {
  const hard = MODULE_PREREQS[moduleKey];
  if (hard && hard.length) return { mode: 'hard', ids: hard };
  const soft = MODULE_SOFT_PREREQS[moduleKey];
  if (soft && soft.length) return { mode: 'soft', ids: soft };
  return { mode: null, ids: [] };
}

// Devuelve los recursos-prerequisito (en orden) de un módulo, o [] si no tiene.
export function prereqsForModule(moduleKey) {
  const { ids } = resolveModulePrereqs(moduleKey);
  return ids.map((id) => PREREQ_RESOURCES[id]).filter(Boolean);
}
