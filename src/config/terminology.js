// Banco de textos: adapta el vocabulario según el tipo de negocio.
// Cada tipo sobreescribe solo lo que cambia; lo demás usa el DEFAULT.
// A futuro, una empresa puede tener su propio `company.terminology` (overrides
// por empresa) para casos finos (barbería vs. estética, ambos SERVICIOS).

const DEFAULT = {
  attendant: 'Vendedor',
  attendantPlural: 'Vendedores',
  service: 'Servicio',
  servicePlural: 'Servicios',
  product: 'Producto',
  productPlural: 'Productos',
  sale: 'Venta',
  salePlural: 'Ventas',
  appointment: 'Cita',
  appointmentPlural: 'Citas',
  customer: 'Cliente',
  customerPlural: 'Clientes',
};

const TERMS_BY_TYPE = {
  SERVICIOS: {
    attendant: 'Barbero',
    attendantPlural: 'Barberos',
    // El módulo se llama "Servicios" (usa el vocabulario por defecto).
  },
  // Barbería: mismo vocabulario que SERVICIOS (para no cambiar nada al migrar).
  BARBERIA: {
    attendant: 'Barbero',
    attendantPlural: 'Barberos',
  },
  COMERCIO: {
    attendant: 'Cajero',
    attendantPlural: 'Cajeros',
  },
  // Accesorios / coleccionables: lo que se vende es un "Artículo".
  ACCESORIOS: {
    attendant: 'Vendedor',
    attendantPlural: 'Vendedores',
    product: 'Artículo',
    productPlural: 'Artículos',
  },
  RESTAURANTE: {
    attendant: 'Mesero',
    attendantPlural: 'Meseros',
    service: 'Plato',
    servicePlural: 'Platos',
    product: 'Plato',
    productPlural: 'Platos',
    catalogLabel: 'Menú', // nombre del módulo (antes "Inventario")
    sale: 'Pedido',
    salePlural: 'Pedidos',
    appointment: 'Reserva',
    appointmentPlural: 'Reservas',
  },
  TELEVENTAS: {
    attendant: 'Asesor',
    attendantPlural: 'Asesores',
    sale: 'Venta realizada',
    salePlural: 'Ventas realizadas',
  },
  ECOMMERCE: {
    attendant: 'Asesor',
    attendantPlural: 'Asesores',
    sale: 'Pedido',
    salePlural: 'Pedidos',
  },
  DISTRIBUCION: {
    attendant: 'Vendedor',
    attendantPlural: 'Vendedores',
    sale: 'Pedido',
    salePlural: 'Pedidos',
  },
  // Distribuidora (mayorista por peso): quien atiende/entrega es el Repartidor;
  // la venta B2B es un Pedido.
  DISTRIBUIDORA: {
    attendant: 'Repartidor',
    attendantPlural: 'Repartidores',
    sale: 'Pedido',
    salePlural: 'Pedidos',
  },

  // ---- Verticales específicas ----
  ODONTOLOGIA: {
    attendant: 'Doctor',
    attendantPlural: 'Doctores',
    customer: 'Paciente',
    customerPlural: 'Pacientes',
    service: 'Tratamiento',
    servicePlural: 'Tratamientos',
  },
  SUPERMERCADO: {
    attendant: 'Cajero',
    attendantPlural: 'Cajeros',
  },
  DROGUERIA: {
    attendant: 'Cajero',
    attendantPlural: 'Cajeros',
    product: 'Medicamento',
    productPlural: 'Medicamentos',
  },
  ROPA: {
    attendant: 'Vendedor',
    attendantPlural: 'Vendedores',
    product: 'Prenda',
    productPlural: 'Prendas',
  },
  CALZADO: {
    attendant: 'Vendedor',
    attendantPlural: 'Vendedores',
    product: 'Par',
    productPlural: 'Pares',
  },
  PANALERIA: {
    attendant: 'Vendedor',
    attendantPlural: 'Vendedores',
  },
  FRUVER: {
    attendant: 'Cajero',
    attendantPlural: 'Cajeros',
  },
  FLORISTERIA: {
    attendant: 'Vendedor',
    attendantPlural: 'Vendedores',
    product: 'Arreglo',
    productPlural: 'Arreglos',
  },
  COMIDA_RAPIDA: {
    attendant: 'Cajero',
    attendantPlural: 'Cajeros',
    product: 'Plato',
    productPlural: 'Platos',
    catalogLabel: 'Menú', // nombre del módulo (antes "Inventario")
    sale: 'Pedido',
    salePlural: 'Pedidos',
  },
  CAFETERIA: {
    attendant: 'Cajero',
    attendantPlural: 'Cajeros',
  },
  CARNICERIA: {
    attendant: 'Cajero',
    attendantPlural: 'Cajeros',
    product: 'Corte',
    productPlural: 'Cortes',
  },

  // ---- Servicios con agenda / recurso ----
  LAVADO_VEHICULOS: {
    attendant: 'Lavador',
    attendantPlural: 'Lavadores',
    service: 'Lavado',
    servicePlural: 'Lavados',
    appointment: 'Turno',
    appointmentPlural: 'Turnos',
  },
  CANCHAS_SINTETICAS: {
    // El "recurso" que se reserva es la cancha (ocupa la columna de agenda).
    attendant: 'Cancha',
    attendantPlural: 'Canchas',
    service: 'Alquiler de cancha',
    servicePlural: 'Alquileres de cancha',
    appointment: 'Reserva',
    appointmentPlural: 'Reservas',
  },
  GUARDA_CASCOS: {
    attendant: 'Encargado',
    attendantPlural: 'Encargados',
    service: 'Guardado',
    servicePlural: 'Guardados',
    // Clientes queda como "Clientes" (NO "Usuarios", para no confundir con
    // Usuarios/Roles del negocio).
  },
  PARQUEADERO: {
    attendant: 'Operario',
    attendantPlural: 'Operarios',
    service: 'Parqueo',
    servicePlural: 'Parqueos',
    sale: 'Factura',
    salePlural: 'Ventas realizadas',
  },

  // ---- Verticales completadas 28/10/2026 ----
  PANADERIA: { attendant: 'Cajero', attendantPlural: 'Cajeros' },
  PESCADERIA: { attendant: 'Cajero', attendantPlural: 'Cajeros' },
  LICORERA: { attendant: 'Cajero', attendantPlural: 'Cajeros' },
  PAPELERIA: { attendant: 'Cajero', attendantPlural: 'Cajeros' },
  FERRETERIA: { attendant: 'Vendedor', attendantPlural: 'Vendedores' },
  PETSHOP: { attendant: 'Vendedor', attendantPlural: 'Vendedores' },
  TECNOLOGIA: { attendant: 'Asesor', attendantPlural: 'Asesores' },
  ASADERO: {
    attendant: 'Cajero', attendantPlural: 'Cajeros',
    product: 'Plato', productPlural: 'Platos', catalogLabel: 'Menú',
    sale: 'Pedido', salePlural: 'Pedidos',
  },
  PIZZERIA: {
    attendant: 'Cajero', attendantPlural: 'Cajeros',
    product: 'Plato', productPlural: 'Platos', catalogLabel: 'Menú',
    sale: 'Pedido', salePlural: 'Pedidos',
  },
  BAR: {
    attendant: 'Mesero', attendantPlural: 'Meseros',
    product: 'Bebida', productPlural: 'Bebidas', catalogLabel: 'Carta',
    sale: 'Pedido', salePlural: 'Pedidos',
  },
  GIMNASIO: {
    attendant: 'Entrenador', attendantPlural: 'Entrenadores',
    service: 'Plan', servicePlural: 'Planes',
    appointment: 'Clase', appointmentPlural: 'Clases',
  },
  TALLER_MECANICO: {
    attendant: 'Mecánico', attendantPlural: 'Mecánicos',
    service: 'Servicio', servicePlural: 'Servicios',
  },
  VETERINARIA: {
    attendant: 'Veterinario', attendantPlural: 'Veterinarios',
    service: 'Consulta', servicePlural: 'Consultas',
  },
  LAVANDERIA: {
    attendant: 'Operario', attendantPlural: 'Operarios',
    service: 'Servicio', servicePlural: 'Servicios',
    sale: 'Orden', salePlural: 'Órdenes',
  },

  // Inmobiliaria: quien atiende es el Asesor; el "producto" es el Inmueble.
  INMOBILIARIA: {
    attendant: 'Asesor',
    attendantPlural: 'Asesores',
    product: 'Inmueble',
    productPlural: 'Inmuebles',
    customer: 'Cliente',
    customerPlural: 'Clientes',
  },

  // Financiera / créditos: quien atiende es el cobrador; lo que se "vende" es un préstamo.
  FINANCIERA: {
    attendant: 'Cobrador',
    attendantPlural: 'Cobradores',
    service: 'Préstamo',
    servicePlural: 'Préstamos',
    sale: 'Préstamo',
    salePlural: 'Préstamos',
    customer: 'Cliente',
    customerPlural: 'Clientes',
  },
};

// Devuelve los términos para una empresa: DEFAULT + por tipo + overrides propios.
export function getTerms(company) {
  const type = company?.type;
  // Vocabulario del tipo: primero el configurado en BD por la plataforma
  // (company.typeTerminology), y si no hay, el mapa por defecto del código.
  const typeTerms =
    company?.typeTerminology && Object.keys(company.typeTerminology).length
      ? company.typeTerminology
      : TERMS_BY_TYPE[type] || {};
  return {
    ...DEFAULT,
    ...typeTerms,
    ...(company?.terminology || {}),
  };
}
