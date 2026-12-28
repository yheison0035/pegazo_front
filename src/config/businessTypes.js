// Módulos (ítems de menú) que lleva CADA tipo de negocio. Lista curada y
// explícita: cada vertical incluye SOLO lo que necesita "sí o sí" para operar.
//
//  - 'settings' (Configuración) siempre está disponible para el dueño (ver
//    useNavigation), no hace falta listarlo aquí.
//  - 'website' (Tienda online) y 'orders' (Pedidos) NO se listan por vertical:
//    aparecen SOLO cuando la plataforma ya montó el sitio del cliente, es decir
//    cuando la empresa tiene `websiteEnabled` Y un `domain` cargado (ver
//    useNavigation). Antes de eso el dueño no ve el módulo.
//
// Claves de módulo disponibles:
//   locals, users, categories, brands, providers, inventory, supplies, purchases,
//   customers, cartera, loyalty, services, appointments, sales, orders,
//   delivered_sales, returns, quotes, cash, mesas, kitchen, expenses, statistics.

// Módulos ocultos temporalmente en TODOS los negocios: aún no están 100%
// terminados y comprobados. Para reactivar uno, quítalo de este conjunto.
//   - (mesas / kitchen ya están activos: flujo de restaurante completo —
//      mesero toma pedidos como tarjetas con estado, cocina en KDS, caja
//      cobra toda la mesa en una venta. Solo los listan RESTAURANTE y
//      COMIDA_RAPIDA, así que solo aparecen ahí.)
//
// La Tienda online (website) y Pedidos (orders) NO se ocultan aquí: tienen su
// propio gateo doble → solo aparecen si la empresa tiene `websiteEnabled` y el
// plan requerido (website: ALTURA+). Ver useNavigation + lib/plans.
export const HIDDEN_MODULES = new Set([]);

export const BUSINESS_TYPES = {
  // ---------- RETAIL (mostrador con productos) ----------
  COMERCIO: [
    'locals', 'users', 'categories', 'brands', 'providers', 'inventory',
    'purchases', 'customers', 'cartera', 'impuestos', 'sales', 'delivered_sales',
    'returns', 'cash', 'expenses', 'payables', 'statistics',
  ],

  SUPERMERCADO: [
    'locals', 'users', 'categories', 'brands', 'providers', 'inventory',
    'purchases', 'customers', 'cartera', 'impuestos', 'sales', 'delivered_sales',
    'returns', 'cash', 'expenses', 'payables', 'statistics',
  ],

  DROGUERIA: [
    'locals', 'users', 'categories', 'brands', 'providers', 'inventory',
    'purchases', 'customers', 'cartera', 'impuestos', 'sales', 'delivered_sales',
    'returns', 'cash', 'expenses', 'payables', 'statistics',
  ],

  ROPA: [
    'locals', 'users', 'categories', 'brands', 'providers', 'inventory',
    'purchases', 'customers', 'cartera', 'impuestos', 'sales', 'delivered_sales',
    'returns', 'cash', 'expenses', 'payables', 'statistics',
  ],

  // Accesorios / coleccionables: peluches, figuras de anime, vasos-figura,
  // slime antiestrés, llaveros, etc. Retail de mostrador con marcas (franquicias)
  // y devoluciones. Mismo set que COMERCIO/ROPA.
  ACCESORIOS: [
    'locals', 'users', 'categories', 'brands', 'providers', 'inventory',
    'purchases', 'customers', 'cartera', 'impuestos', 'sales', 'delivered_sales',
    'returns', 'cash', 'expenses', 'payables', 'statistics',
  ],

  // Tienda de calzado / zapatería: retail con variantes por talla + color y
  // devoluciones (cambios de talla). Mismo set que ROPA.
  CALZADO: [
    'locals', 'users', 'categories', 'brands', 'providers', 'inventory',
    'purchases', 'customers', 'cartera', 'impuestos', 'sales', 'delivered_sales',
    'returns', 'cash', 'expenses', 'payables', 'statistics',
  ],

  // Pañalería: todo para bebés (pañales por etapa, ropa por talla, fórmulas,
  // accesorios). Retail con variantes + marcas + devoluciones + fidelización.
  PANALERIA: [
    'locals', 'users', 'categories', 'brands', 'providers', 'inventory',
    'purchases', 'customers', 'cartera', 'impuestos', 'loyalty', 'sales',
    'delivered_sales', 'returns', 'cash', 'expenses', 'payables', 'statistics',
  ],

  // Perecederos por peso: sin marcas, sin devoluciones (producto perecedero).
  FRUVER: [
    'locals', 'users', 'categories', 'providers', 'inventory', 'purchases',
    'customers', 'cartera', 'impuestos', 'sales', 'delivered_sales', 'cash',
    'expenses', 'payables', 'statistics',
  ],

  CARNICERIA: [
    'locals', 'users', 'categories', 'providers', 'inventory', 'purchases',
    'customers', 'cartera', 'impuestos', 'sales', 'delivered_sales', 'cash',
    'expenses', 'payables', 'statistics',
  ],

  CAFETERIA: [
    'locals', 'users', 'categories', 'providers', 'inventory', 'purchases',
    'customers', 'cartera', 'impuestos', 'sales', 'delivered_sales', 'cash',
    'expenses', 'payables', 'statistics',
  ],

  // Floristería: cotiza arreglos para eventos (domicilios: módulo futuro).
  FLORISTERIA: [
    'locals', 'users', 'categories', 'providers', 'inventory', 'purchases',
    'customers', 'cartera', 'impuestos', 'quotes', 'sales', 'delivered_sales',
    'cash', 'expenses', 'payables', 'statistics',
  ],

  // Puesto/stand de feria o evento: operación de venta simple.
  FERIA: [
    'locals', 'users', 'categories', 'providers', 'inventory', 'purchases', 'customers', 'cartera', 'impuestos',
    'sales', 'delivered_sales', 'returns', 'cash', 'expenses', 'payables', 'statistics',
  ],

  // ---------- COMIDA (salón + cocina) ----------
  RESTAURANTE: [
    'locals', 'users', 'categories', 'providers', 'inventory', 'supplies', 'purchases',
    'customers', 'cartera', 'impuestos', 'mesas', 'kitchen', 'sales', 'delivered_sales',
    'cash', 'expenses', 'payables', 'statistics',
  ],

  COMIDA_RAPIDA: [
    'locals', 'users', 'categories', 'providers', 'inventory', 'supplies', 'purchases',
    'customers', 'cartera', 'impuestos', 'mesas', 'kitchen', 'sales', 'delivered_sales',
    'cash', 'expenses', 'payables', 'statistics',
  ],

  // ---------- SERVICIOS CON AGENDA ----------
  // Barbería / spa / estética: NO usa cotizaciones ni devoluciones.
  SERVICIOS: [
    'locals', 'users', 'categories', 'brands', 'providers', 'inventory',
    'purchases', 'customers', 'cartera', 'impuestos', 'loyalty', 'services', 'appointments',
    'sales', 'delivered_sales', 'cash', 'expenses', 'payables', 'employee-charges', 'statistics',
  ],

  // Barbería: idéntica a SERVICIOS (tipo propio para identificarse como Barbería).
  BARBERIA: [
    'locals', 'users', 'categories', 'brands', 'providers', 'inventory',
    'purchases', 'customers', 'cartera', 'impuestos', 'loyalty', 'services', 'appointments',
    'sales', 'delivered_sales', 'cash', 'expenses', 'payables', 'employee-charges', 'statistics',
  ],

  // Odontología: presupuestos de tratamiento (quotes) + agenda de pacientes.
  ODONTOLOGIA: [
    'locals', 'users', 'categories', 'providers', 'inventory', 'purchases',
    'customers', 'cartera', 'impuestos', 'loyalty', 'services', 'appointments', 'quotes', 'clinical',
    'sales', 'delivered_sales', 'cash', 'expenses', 'payables', 'employee-charges', 'statistics',
  ],

  // ---------- CANALES DE VENTA (remoto / online / mayorista) ----------
  // Televentas: pedidos por teléfono/redes, con cotización previa.
  TELEVENTAS: [
    'locals', 'users', 'categories', 'brands', 'providers', 'inventory',
    'purchases', 'customers', 'cartera', 'impuestos','quotes', 'sales',
    'delivered_sales', 'returns', 'expenses', 'payables', 'statistics',
  ],

  // Ecommerce: pedidos web + devoluciones (el estado de envío se gestiona en Pedidos).
  ECOMMERCE: [
    'locals', 'users', 'categories', 'brands', 'providers', 'inventory',
    'purchases', 'customers', 'cartera', 'impuestos','sales', 'delivered_sales',
    'returns', 'expenses', 'payables', 'statistics',
  ],

  // Distribución / mayorista: pedidos B2B con cotización.
  DISTRIBUCION: [
    'locals', 'users', 'categories', 'brands', 'providers', 'inventory',
    'purchases', 'customers', 'cartera', 'impuestos','quotes', 'sales', 'delivered_sales',
    'returns', 'expenses', 'payables', 'statistics',
  ],

  // Distribuidora (mayorista: masa/alimentos y cualquier distribuidor que
  // PRODUCE y distribuye). B2B con cotización y venta a crédito, por peso, e
  // Insumos (materia prima + recetas) para controlar la producción.
  DISTRIBUIDORA: [
    'locals', 'users', 'categories', 'brands', 'providers', 'inventory', 'supplies',
    'purchases', 'customers', 'cartera', 'impuestos', 'quotes', 'sales', 'delivered_sales',
    'returns', 'expenses', 'payables', 'statistics',
  ],

  // ---------- SERVICIOS CON AGENDA / RECURSO ----------
  // Lavado de vehículos: turnos, comisión al lavador, fidelización y productos.
  LAVADO_VEHICULOS: [
    'locals', 'users', 'categories', 'providers', 'inventory', 'purchases',
    'customers', 'cartera', 'impuestos', 'loyalty', 'services', 'appointments',
    'sales', 'delivered_sales', 'cash', 'expenses', 'payables', 'employee-charges', 'statistics',
  ],

  // Canchas sintéticas: cada cancha es un recurso con agenda; reserva por hora.
  CANCHAS_SINTETICAS: [
    'locals', 'users', 'categories', 'providers', 'inventory', 'purchases',
    'customers', 'cartera', 'impuestos', 'loyalty', 'memberships', 'services', 'appointments',
    'sales', 'delivered_sales', 'cash', 'expenses', 'payables', 'statistics',
  ],

  // Guarda cascos: TODO se maneja desde 'storage' (recibir, historial y cobrar/
  // entregar en un solo lugar). Por eso NO lleva 'sales' (Realizar Factura),
  // 'cartera' ni 'services' — evita un segundo punto de cobro y confusión.
  // 'storage' es EXCLUSIVO de este tipo. Conserva delivered_sales (historial de
  // ventas), caja, inventario y demás para operar.
  GUARDA_CASCOS: [
    'locals', 'users', 'categories', 'providers', 'inventory', 'purchases',
    'customers', 'impuestos', 'loyalty', 'memberships', 'storage',
    'delivered_sales', 'cash', 'expenses', 'payables', 'statistics',
  ],

  // Parqueadero: TODO se cobra desde 'parking' (ingreso/salida/factura), como
  // guarda cascos. 'parking' es EXCLUSIVO de este tipo.
  PARQUEADERO: [
    'locals', 'users', 'parking', 'customers', 'memberships', 'categories',
    'inventory', 'providers', 'purchases', 'impuestos', 'loyalty',
    'delivered_sales', 'cash', 'expenses', 'payables', 'statistics',
  ],

  // ---------- VERTICALES COMPLETADAS 28/10/2026 (antes solo etiqueta) ----------
  // Panadería: proveedores, marcas, insumos/recetas y venta por unidad o peso.
  PANADERIA: [
    'locals', 'users', 'categories', 'brands', 'providers', 'inventory', 'supplies',
    'purchases', 'customers', 'cartera', 'impuestos', 'loyalty', 'sales', 'delivered_sales',
    'returns', 'cash', 'expenses', 'payables', 'statistics',
  ],
  // Pescadería: perecedero por peso (como carnicería).
  PESCADERIA: [
    'locals', 'users', 'categories', 'providers', 'inventory', 'purchases',
    'customers', 'cartera', 'impuestos', 'sales', 'delivered_sales', 'cash',
    'expenses', 'payables', 'statistics',
  ],
  LICORERA: [
    'locals', 'users', 'categories', 'brands', 'providers', 'inventory',
    'purchases', 'customers', 'cartera', 'impuestos', 'sales', 'delivered_sales',
    'returns', 'cash', 'expenses', 'payables', 'statistics',
  ],
  PAPELERIA: [
    'locals', 'users', 'categories', 'brands', 'providers', 'inventory',
    'purchases', 'customers', 'cartera', 'impuestos', 'sales', 'delivered_sales',
    'returns', 'cash', 'expenses', 'payables', 'statistics',
  ],
  PETSHOP: [
    'locals', 'users', 'categories', 'brands', 'providers', 'inventory',
    'purchases', 'customers', 'cartera', 'impuestos', 'loyalty', 'sales', 'delivered_sales',
    'returns', 'cash', 'expenses', 'payables', 'statistics',
  ],
  FERRETERIA: [
    'locals', 'users', 'categories', 'brands', 'providers', 'inventory',
    'purchases', 'customers', 'cartera', 'impuestos', 'quotes', 'sales', 'delivered_sales',
    'returns', 'cash', 'expenses', 'payables', 'statistics',
  ],
  // Tecnología / celulares: cotizaciones y devoluciones (garantía).
  TECNOLOGIA: [
    'locals', 'users', 'categories', 'brands', 'providers', 'inventory',
    'purchases', 'customers', 'cartera', 'impuestos', 'quotes', 'sales', 'delivered_sales',
    'returns', 'cash', 'expenses', 'payables', 'statistics',
  ],
  // Comida: salón + cocina (asadero vende por porción/peso vía perfil de producto).
  ASADERO: [
    'locals', 'users', 'categories', 'providers', 'inventory', 'supplies', 'purchases',
    'customers', 'cartera', 'impuestos', 'mesas', 'kitchen', 'sales', 'delivered_sales',
    'cash', 'expenses', 'payables', 'statistics',
  ],
  BAR: [
    'locals', 'users', 'categories', 'providers', 'inventory', 'supplies', 'purchases',
    'customers', 'cartera', 'impuestos', 'mesas', 'kitchen', 'sales', 'delivered_sales',
    'cash', 'expenses', 'payables', 'statistics',
  ],
  PIZZERIA: [
    'locals', 'users', 'categories', 'providers', 'inventory', 'supplies', 'purchases',
    'customers', 'cartera', 'impuestos', 'mesas', 'kitchen', 'sales', 'delivered_sales',
    'cash', 'expenses', 'payables', 'statistics',
  ],
  // Servicios con agenda: entrenador / mecánico / veterinario.
  GIMNASIO: [
    'locals', 'users', 'categories', 'brands', 'providers', 'inventory',
    'purchases', 'customers', 'cartera', 'impuestos', 'loyalty', 'memberships',
    'services', 'appointments', 'sales', 'delivered_sales', 'cash', 'expenses',
    'payables', 'employee-charges', 'statistics',
  ],
  TALLER_MECANICO: [
    'locals', 'users', 'categories', 'brands', 'providers', 'inventory',
    'purchases', 'customers', 'cartera', 'impuestos', 'quotes', 'services',
    'appointments', 'sales', 'delivered_sales', 'cash', 'expenses', 'payables',
    'employee-charges', 'statistics',
  ],
  VETERINARIA: [
    'locals', 'users', 'categories', 'brands', 'providers', 'inventory',
    'purchases', 'customers', 'cartera', 'impuestos', 'loyalty', 'services',
    'appointments', 'quotes', 'clinical', 'sales', 'delivered_sales', 'cash',
    'expenses', 'payables', 'employee-charges', 'statistics',
  ],
  // Lavandería: órdenes como servicios + productos, sin agenda.
  LAVANDERIA: [
    'locals', 'users', 'categories', 'providers', 'inventory', 'purchases',
    'customers', 'cartera', 'impuestos', 'loyalty', 'services', 'sales',
    'delivered_sales', 'cash', 'expenses', 'payables', 'statistics',
  ],

  // Financiera / créditos: TODO gira alrededor del préstamo ('prestamos'). Sin
  // 'sales', 'inventory' ni 'cartera' (el fiado de ventas no aplica): la plata
  // entra por abonos y sale por desembolsos, ambos registrados en caja.
  FINANCIERA: [
    'locals', 'users', 'customers', 'prestamos', 'cash', 'expenses', 'payables',
    'employee-charges', 'statistics',
  ],

  // Inmobiliaria: dominio propio (catálogo de inmuebles + propietarios +
  // prospectos/embudo). NO usa inventory/sales/caja: no es venta de mostrador.
  // Contratos y recaudo de canon son una fase futura. 'properties' ancla el
  // vertical (como 'prestamos' en financiera).
  INMOBILIARIA: [
    'locals', 'users', 'properties', 'property-owners', 'leads', 'customers',
    'expenses', 'payables', 'statistics',
  ],

  // Cuadros y arte (lienzos, fotos personalizadas, imágenes religiosas,
  // abstractos…). Retail de mostrador con POS y proveedores (lienzos, marcos,
  // tintas): lleva caja, compras, gastos, cuentas por pagar e IVA como
  // cualquier comercio. El fiado (cartera) y las devoluciones quedan como
  // opción del asistente de alta (apagados por defecto: el arte no se suele
  // vender a crédito ni las piezas personalizadas se devuelven). Sin 'brands'
  // (se organiza por categoría). La tienda online y su checkout (p. ej. por
  // WhatsApp) se habilitan por empresa, aparte del POS presencial.
  CUADROS: [
    'locals', 'users', 'categories', 'providers', 'inventory', 'purchases',
    'customers', 'impuestos', 'sales', 'delivered_sales', 'cash',
    'expenses', 'payables', 'statistics', 'blog',
  ],
};
