import {
  BuildingStorefrontIcon,
  WrenchScrewdriverIcon,
} from '@heroicons/react/24/outline';
import { getLocals } from '@/lib/api/routes/locals';
import { getServices } from '@/lib/api/routes/services';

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
};

// Mapa módulo → prerequisitos (en orden). La clave del módulo es el último
// segmento de la ruta /dashboard/<key>. Fase 1: solo los módulos cuyo backend
// EXIGE una sede (o un servicio) para poder guardar.
export const MODULE_PREREQS = {
  sales: ['locals'], // Realizar factura (POS): venta requiere sede
  cartera: ['locals'], // Créditos / cuentas por cobrar: venta a crédito requiere sede
  services: ['locals'], // Crear servicio requiere al menos una sede
  appointments: ['locals', 'services'], // Cita requiere sede y servicio
};

// Devuelve los recursos-prerequisito (en orden) de un módulo, o [] si no tiene.
export function prereqsForModule(moduleKey) {
  const ids = MODULE_PREREQS[moduleKey] || [];
  return ids.map((id) => PREREQ_RESOURCES[id]).filter(Boolean);
}
