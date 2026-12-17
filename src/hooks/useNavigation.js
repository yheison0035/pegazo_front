'use client';

import { BUSINESS_TYPES, HIDDEN_MODULES } from '@/config/businessTypes';
import { pruneOrphanModules } from '@/config/modules';
import { NAVIGATION } from '@/config/navigation';
import { PLATFORM_NAVIGATION } from '@/config/platformNavigation';
import {
  planAllowsModuleDynamic,
  requiredPlanForModuleDynamic,
} from '@/lib/plans';
import { getTerms } from '@/config/terminology';
import { useAuth } from '@/context/authContext';

export default function useNavigation() {
  const auth = useAuth();
  const usuario = auth?.usuario;

  if (!usuario) return [];

  const role = usuario.role;

  if (role === 'SUPER_PLATFORM_ADMIN') {
    return PLATFORM_NAVIGATION;
  }

  const businessType = usuario.company?.type || 'COMERCIO';
  const plan = usuario.company?.plan;

  // Control MANUAL de módulos por empresa (definido por la plataforma). Si tiene
  // valores, MANDA: el cliente solo ve los módulos marcados. Vacío = por defecto
  // (según su tipo de negocio). 'dashboard' y 'settings' siempre disponibles.
  const manual = usuario.company?.enabledModules;
  const useManual = Array.isArray(manual) && manual.length > 0;
  const CORE = new Set(['dashboard', 'settings', 'billing']);

  // Etiquetas del menú según la vertical (Clientes→Pacientes, etc.).
  const t = getTerms(usuario.company);
  const navLabelByModule = {
    customers: t.customerPlural,
    services: t.servicePlural,
    appointments: t.appointmentPlural,
    // "Inventario" -> nombre propio: catalogLabel (ej. "Menú" en restaurante)
    // o el plural del producto de la vertical (Medicamentos, Prendas…).
    inventory:
      t.catalogLabel ||
      (t.productPlural !== 'Productos' ? t.productPlural : null),
  };

  // Módulos del tipo de negocio. La plataforma los configura en BD
  // (company.typeModules, vía BusinessTypeConfig); si no hay configuración se
  // cae al mapa por defecto del código. 'settings' siempre disponible.
  const typeModules = usuario.company?.typeModules;
  const baseModules =
    Array.isArray(typeModules) && typeModules.length > 0
      ? typeModules
      : BUSINESS_TYPES[businessType] || BUSINESS_TYPES.COMERCIO;
  const modules = [
    ...baseModules,
    'settings',
    // Aviso de consignaciones al banco: disponible para cualquier negocio.
    'bank',
  ];

  // Planes separe (apartados): aplica a negocios que venden PRODUCTOS por POS
  // (tienen 'sales' + 'inventory'). No aplica a servicios puros ni a guarda
  // cascos (que no usa 'sales').
  if (
    baseModules.includes('sales') &&
    baseModules.includes('inventory') &&
    !modules.includes('layaway')
  ) {
    modules.push('layaway');
  }

  // Catálogo web: página pública view-only para negocios de PRODUCTOS (tienen
  // inventario y NO usan agenda de citas). Los de servicios editan su página
  // pública desde Citas → Diseño.
  if (
    baseModules.includes('inventory') &&
    !baseModules.includes('appointments') &&
    !modules.includes('catalog-web')
  ) {
    modules.push('catalog-web');
  }

  // La Tienda online (y Pedidos) SOLO aparecen cuando la plataforma ya montó el
  // sitio del cliente: requiere `websiteEnabled` Y un `domain` cargado. Mientras
  // superplatform no le adquiera/asigne el dominio y cargue el sitio, el dueño
  // no ve el módulo. Así queda 100% dinámico según el estado real de su tienda.
  if (usuario.company?.websiteEnabled && usuario.company?.domain) {
    modules.push('website');
    if (!modules.includes('orders')) modules.push('orders');
    // Reseñas y Preguntas frecuentes NO son módulos de menú: viven como secciones
    // (pestañas) dentro de "Tienda online", y se muestran allí según el componente
    // que la plataforma haya habilitado (storeComponents).
  }

  // Sección Contabilidad (activos y, a futuro, plan de cuentas / estados). Se
  // muestra cuando el dueño la activa (accountingEnabled); el plan (Altura+)
  // decide si queda desbloqueada o con candado. Disponible en cualquier tipo.
  if (usuario.company?.accountingEnabled) {
    if (usuario.company?.hasAccountant) {
      // La lleva un contador enlazado. El detalle técnico (plan de cuentas,
      // libros, estados financieros, calendario) vive con el contador para no
      // saturar al dueño. Pero el dueño SÍ ve lo que entiende: el resumen simple
      // y sus Activos (los bienes/equipos de su negocio).
      modules.push('resumen-contable');
      modules.push('assets');
    } else {
      modules.push('assets');
      modules.push('plan-cuentas');
      modules.push('asientos');
      modules.push('libros');
      modules.push('estados-financieros');
      modules.push('calendario-tributario');
    }
  }

  // Facturación/nómina electrónica DIAN: `einvoicingReleased` (del backend) ya
  // combina las 2 condiciones — que Pegazo (Proveedor Tecnológico) tenga su
  // certificado cargado Y que la empresa la tenga activada. Mientras no haya
  // certificado del PT, NADIE la ve (para que los clientes no se confundan).
  if (usuario.company?.einvoicingReleased) {
    modules.push('facturacion-electronica');
    // Nómina electrónica: mismo enlace DIAN; el candado de plan (Órbita) decide.
    modules.push('nomina-electronica');
  }

  // Oculta los módulos que aún no están 100% terminados/comprobados y poda los
  // que queden huérfanos (un módulo cuyo padre no está presente; ver
  // MODULE_DEPENDENCIES). Así nunca se muestra, p. ej., Devoluciones sin el POS.
  const visibleModules = pruneOrphanModules(
    modules.filter((m) => !HIDDEN_MODULES.has(m)),
  );

  // Cuando la plataforma arma los módulos a mano (enabledModules), también se
  // podan los huérfanos: si marcó un hijo pero no su padre, el hijo no aparece.
  const manualAllowed = useManual ? new Set(pruneOrphanModules(manual)) : null;

  // Filtrar por módulos del negocio + rol. El gating por plan NO oculta: marca
  // el módulo como "bloqueado" (candado) para poder ofrecer el plan superior.
  // Gating: cada catálogo hereda la visibilidad (vertical + plan) de su módulo
  // padre. Así nunca aparece en una vertical que no usa el módulo.
  const GATING_PARENT = {
    simulador: 'prestamos',
    ruta: 'prestamos',
    abonos: 'prestamos',
    productos: 'prestamos',
    reportes: 'prestamos',
    'expense-categories': 'expenses',
    'charge-categories': 'employee-charges',
    'payment-methods': 'sales',
    'units-of-measure': 'inventory',
    'customer-segments': 'customers',
    'rest-days': 'appointments',
  };
  // Anidado visual (acordeón): bajo qué ítem del menú se agrupa. Puede diferir
  // del gating (ej: métodos de pago se agrupan bajo Caja, pero se muestran
  // siempre que haya ventas; si no hay Caja en la vertical, quedan sueltos).
  const NEST_PARENT = {
    simulador: 'prestamos',
    ruta: 'prestamos',
    abonos: 'prestamos',
    productos: 'prestamos',
    reportes: 'prestamos',
    'expense-categories': 'expenses',
    'charge-categories': 'employee-charges',
    'payment-methods': 'cash',
    'units-of-measure': 'inventory',
    'customer-segments': 'customers',
    'rest-days': 'appointments',
  };
  // Etiqueta del sub-ítem que abre la vista propia del módulo padre.
  const SELF_LABEL = {
    prestamos: 'Lista de préstamos',
    expenses: 'Lista de gastos',
    'employee-charges': 'Lista de cargos',
    cash: 'Ver caja',
    inventory: 'Ver inventario',
    customers: 'Lista de clientes',
    appointments: 'Ver agenda',
  };

  const isAllowedKey = (k) =>
    CORE.has(k) ||
    (useManual ? manualAllowed.has(k) : visibleModules.includes(k));

  const filteredSections = NAVIGATION.map((section) => {
    const items = section.items
      .filter((item) => {
        const key = item.href.split('/').pop();
        // Inicio/Configuración siempre; los catálogos heredan de su padre; los
        // demás: si hay control manual, solo los marcados; si no, los de la
        // vertical.
        const allowedByModule =
          isAllowedKey(key) ||
          (GATING_PARENT[key] && isAllowedKey(GATING_PARENT[key]));
        return allowedByModule && item.roles.includes(role);
      })
      .map((item) => {
        const key = item.href.split('/').pop();
        // El candado de plan usa el módulo padre para los catálogos.
        const planKey = GATING_PARENT[key] || key;
        const locked = useManual
          ? false
          : !planAllowsModuleDynamic(plan, planKey, usuario.planConfig);
        return {
          ...item,
          name: navLabelByModule[key] || item.name,
          locked,
          requiredPlan: locked
            ? requiredPlanForModuleDynamic(planKey, usuario.planConfig)
            : null,
        };
      });

    // Anida los catálogos como sub-ítems de su módulo padre (acordeón). El padre
    // pasa a ser un grupo que NO navega: su vista propia entra como primer
    // sub-ítem ("Lista de gastos", etc.).
    const byKey = {};
    for (const it of items) byKey[it.href.split('/').pop()] = it;
    const nested = [];
    for (const it of items) {
      const key = it.href.split('/').pop();
      const parentKey = NEST_PARENT[key];
      const parent = parentKey ? byKey[parentKey] : null;
      if (parent) {
        if (!parent.children) {
          parent.isGroup = true;
          parent.children = [
            {
              name: SELF_LABEL[parentKey] || parent.name,
              href: parent.href,
              icon: parent.icon,
              roles: parent.roles,
              locked: parent.locked,
              requiredPlan: parent.requiredPlan,
            },
          ];
        }
        parent.children.push(it);
      } else {
        nested.push(it);
      }
    }

    return { ...section, items: nested };
  }).filter((section) => section.items.length > 0);

  return filteredSections;
}
