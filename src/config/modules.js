// Módulos que la plataforma (superplatform) puede habilitar/deshabilitar por
// empresa con un check. 'dashboard' (Inicio) y 'settings' (Configuración)
// siempre están disponibles para el dueño, por eso no se listan aquí.
// La clave (key) es el último segmento de la ruta /dashboard/<key>.
//
// IMPORTANTE — los grupos y el orden aquí son LOS MISMOS que ve el dueño en su
// menú lateral (src/config/navigation.js): Atención → Ventas → Clientes →
// Catálogo → Finanzas → Administración → Tienda online. Así, al configurar un
// tipo de negocio, los módulos quedan organizados igual que como el dueño los
// verá, y es fácil de entender.
//
// NOTA: la sección "Contabilidad" (Activos, Plan de cuentas, Libros, Estados
// financieros, Calendario tributario, Resumen contable) y la DIAN (Facturación
// electrónica) NO se activan por tipo de negocio: se encienden por flags de la
// empresa (accountingEnabled / hasAccountant / isTestCompany) desde el panel de
// la empresa. Por eso no aparecen como checks aquí.
export const TOGGLEABLE_MODULES = [
  // ── Atención (agenda / salón / recurso) ──
  { key: 'appointments', label: 'Citas', group: 'Atención' },
  { key: 'clinical', label: 'Historia clínica (salud)', group: 'Atención' },
  { key: 'mesas', label: 'Mesas (restaurante)', group: 'Atención' },
  { key: 'kitchen', label: 'Cocina (KDS)', group: 'Atención' },
  { key: 'storage', label: 'Guarda cascos', group: 'Atención' },
  { key: 'parking', label: 'Parqueadero', group: 'Atención' },

  // ── Inmobiliaria ──
  { key: 'properties', label: 'Inmuebles (catálogo)', group: 'Inmobiliaria' },
  { key: 'property-owners', label: 'Propietarios', group: 'Inmobiliaria' },
  { key: 'leads', label: 'Prospectos (embudo)', group: 'Inmobiliaria' },

  // ── Ventas ──
  { key: 'sales', label: 'Realizar factura (POS)', group: 'Ventas' },
  { key: 'delivered_sales', label: 'Ventas realizadas', group: 'Ventas' },
  { key: 'cash', label: 'Caja (abrir/cerrar)', group: 'Ventas' },
  { key: 'cartera', label: 'Créditos', group: 'Ventas' },
  { key: 'prestamos', label: 'Préstamos (financiera)', group: 'Ventas' },
  { key: 'layaway', label: 'Plan separe (apartados)', group: 'Ventas' },
  { key: 'returns', label: 'Devoluciones', group: 'Ventas' },
  { key: 'quotes', label: 'Cotizaciones', group: 'Ventas' },

  // ── Clientes ──
  { key: 'customers', label: 'Clientes', group: 'Clientes' },
  { key: 'loyalty', label: 'Fidelización', group: 'Clientes' },
  { key: 'memberships', label: 'Membresías', group: 'Clientes' },

  // ── Catálogo (lo que vende + con qué se surte) ──
  { key: 'services', label: 'Servicios', group: 'Catálogo' },
  { key: 'inventory', label: 'Inventario', group: 'Catálogo' },
  { key: 'catalog-web', label: 'Catálogo web (página pública)', group: 'Catálogo' },
  { key: 'categories', label: 'Categorías', group: 'Catálogo' },
  { key: 'brands', label: 'Marcas', group: 'Catálogo' },
  { key: 'supplies', label: 'Insumos', group: 'Catálogo' },
  { key: 'providers', label: 'Proveedores', group: 'Catálogo' },
  { key: 'purchases', label: 'Compras', group: 'Catálogo' },

  // ── Finanzas ──
  { key: 'expenses', label: 'Gastos', group: 'Finanzas' },
  { key: 'payables', label: 'Cuentas por pagar', group: 'Finanzas' },
  { key: 'employee-charges', label: 'Cargos a empleados', group: 'Finanzas' },
  { key: 'bank', label: 'Consignaciones (banco)', group: 'Finanzas' },
  { key: 'impuestos', label: 'Impuestos (IVA)', group: 'Finanzas' },
  { key: 'statistics', label: 'Estadísticas y reportes', group: 'Finanzas' },
  { key: 'nomina-electronica', label: 'Nómina electrónica', group: 'Finanzas' },

  // ── Administración ──
  { key: 'users', label: 'Usuarios y roles', group: 'Administración' },
  { key: 'locals', label: 'Locales / sedes', group: 'Administración' },

  // ── Tienda online ──
  { key: 'website', label: 'Tienda online', group: 'Tienda online' },
  { key: 'orders', label: 'Pedidos de la tienda', group: 'Tienda online' },
  { key: 'blog', label: 'Blog', group: 'Tienda online' },
];

export const MODULE_KEYS = TOGGLEABLE_MODULES.map((m) => m.key);

// Agrupadas para pintar la pantalla de checks por secciones (respeta el orden
// de aparición arriba, que es el mismo del menú del dueño).
export const MODULE_GROUPS = TOGGLEABLE_MODULES.reduce((acc, m) => {
  (acc[m.group] = acc[m.group] || []).push(m);
  return acc;
}, {});

// ──────────────────────────────────────────────────────────────────────────
// RELACIÓN ENTRE MÓDULOS (dependencias duras)
//
// Un módulo "hijo" NO tiene sentido si su(s) módulo(s) "padre" no está(n)
// visible(s): es una sub-función de ese padre. La clave es el hijo; el valor,
// los padres que DEBEN estar presentes (todos). Se usa para:
//   1) Podar el menú en runtime (useNavigation) — nunca mostrar un hijo cuyo
//      padre esté oculto, también cuando la plataforma arma los módulos a mano
//      (enabledModules).
//   2) Validar en tests que ningún tipo de negocio quede mal armado.
//
// REGLA: solo se listan dependencias REALES (sub-función de). Se deja fuera a
// propósito lo que NO depende:
//   - `delivered_sales` (historial de ventas) NO depende de `sales`: en guarda
//     cascos / parqueadero el cobro va por `storage`/`parking` y aun así hay
//     historial. Es una salida de CUALQUIER punto de cobro, no de `sales`.
//   - `cash`, `expenses`, `payables`, `impuestos`, `employee-charges`,
//     `statistics` operan solos (no cuelgan de otro módulo).
//
// Mantener en sintonía con business-types.seed.ts del backend (misma relación).
export const MODULE_DEPENDENCIES = {
  // Catálogo
  brands: ['inventory'], // la marca es un atributo del producto
  supplies: ['inventory'], // insumos/recetas se descuentan del inventario
  purchases: ['inventory', 'providers'], // comprar stock a un proveedor
  'catalog-web': ['inventory'], // la página pública publica el inventario

  // Ventas
  returns: ['sales'], // se devuelve una venta
  cartera: ['sales'], // el fiado nace de una venta a crédito
  layaway: ['sales', 'inventory'], // apartar un producto y cobrarlo por partes

  // Clientes
  loyalty: ['customers'], // la fidelización premia al cliente
  memberships: ['customers'], // la membresía es de un cliente

  // Atención
  appointments: ['services'], // se agenda un servicio
  clinical: ['appointments'], // la historia clínica nace de la atención
  kitchen: ['mesas'], // el KDS cocina lo pedido en mesa

  // Tienda online
  orders: ['website'], // los pedidos llegan de la tienda online

  // Inmobiliaria
  'property-owners': ['properties'], // el propietario es dueño de un inmueble
  leads: ['properties'], // el prospecto pregunta por un inmueble
};

// Quita de una lista de módulos los que queden "huérfanos": un módulo cuyo
// padre (MODULE_DEPENDENCIES) no está presente. Es iterativo: si un padre se
// cae, sus hijos también. Conserva el orden original de `keys`.
export function pruneOrphanModules(keys) {
  const present = new Set(keys);
  let changed = true;
  while (changed) {
    changed = false;
    for (const key of Array.from(present)) {
      const deps = MODULE_DEPENDENCIES[key];
      if (deps && !deps.every((d) => present.has(d))) {
        present.delete(key);
        changed = true;
      }
    }
  }
  return keys.filter((key) => present.has(key));
}
