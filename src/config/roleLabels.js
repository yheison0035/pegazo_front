import { getTerms } from './terminology';

// Etiqueta base de cada rol, independiente de la vertical.
const BASE_LABELS = {
  SUPER_PLATFORM_ADMIN: 'Administrador de plataforma',
  SUPER_ADMIN: 'Administrador principal',
  ADMIN: 'Administrador',
  COORDINADOR: 'Coordinador',
  ASESOR: 'Vendedor',
  VENTAS: 'Vendedor',
  AUXILIAR: 'Auxiliar',
  BODEGUERO: 'Bodeguero',
  RECEPCIONISTA: 'Recepcionista',
  CAJA: 'Cajero',
  MESERO: 'Mesero',
  COCINERO: 'Cocinero',
  // El rol "Profesional" es el que presta el servicio; su nombre cambia por
  // vertical (Barbero, Doctor, Estilista…). BARBERO queda como alias heredado.
  PROFESIONAL: 'Profesional',
  BARBERO: 'Profesional',
  CONTADOR: 'Contador',
  ANALISTA: 'Analista de crédito',
  COBRADOR: 'Cobrador',
};

// Roles cuyo nombre visible se toma de la terminología del negocio (attendant):
// el "Profesional/Atendedor" que presta el servicio.
const VERTICAL_LABELED = new Set(['PROFESIONAL', 'BARBERO']);

// Roles que NO se ofrecen al crear un usuario (obsoletos o de sistema), pero
// siguen siendo válidos si ya estaban asignados.
export const LEGACY_ROLES = new Set(['BARBERO', 'VENTAS']);

// Roles que tiene sentido asignar en cada tipo de negocio. El dropdown de
// creación de usuarios solo ofrece estos (ADMIN siempre disponible). Un rol
// heredado ya asignado sigue siendo válido aunque no aparezca aquí.
const ROLES_BY_TYPE = {
  // Servicios con agenda: el "Profesional" atiende (Barbero/Doctor/Estilista…)
  SERVICIOS: ['ADMIN', 'RECEPCIONISTA', 'PROFESIONAL', 'CAJA', 'AUXILIAR'],
  // Barbería: solo Administrador, Recepcionista, Barbero y Contador (CONTADOR se
  // añade solo más abajo). El "Profesional" es el Barbero (recibe comisión) y su
  // etiqueta sale de la terminología del negocio ("Barbero"). Sin Cajero ni
  // Auxiliar: en barbería la recepción hace la caja.
  BARBERIA: ['ADMIN', 'RECEPCIONISTA', 'PROFESIONAL'],
  ODONTOLOGIA: ['ADMIN', 'RECEPCIONISTA', 'PROFESIONAL', 'CAJA', 'AUXILIAR'],

  // Comida: salón y cocina
  RESTAURANTE: ['ADMIN', 'CAJA', 'MESERO', 'COCINERO'],
  COMIDA_RAPIDA: ['ADMIN', 'CAJA', 'MESERO', 'COCINERO'],

  // Canales de venta (pedidos)
  TELEVENTAS: ['ADMIN', 'ASESOR', 'BODEGUERO', 'CAJA'],
  ECOMMERCE: ['ADMIN', 'ASESOR', 'BODEGUERO', 'CAJA'],
  DISTRIBUCION: ['ADMIN', 'ASESOR', 'BODEGUERO', 'CAJA'],

  // Servicios con agenda/recurso
  // Lavado: el "Profesional" es el Lavador (recibe comisión).
  LAVADO_VEHICULOS: ['ADMIN', 'RECEPCIONISTA', 'PROFESIONAL', 'CAJA', 'AUXILIAR'],
  // Canchas: cada cancha se crea como "recurso" (rol Profesional → "Cancha")
  // para que aparezca como columna en la agenda de reservas.
  CANCHAS_SINTETICAS: ['ADMIN', 'RECEPCIONISTA', 'PROFESIONAL', 'CAJA'],
  // Guarda cascos: el ASESOR recibe/entrega cascos y cobra; recepción y caja.
  GUARDA_CASCOS: ['ADMIN', 'RECEPCIONISTA', 'ASESOR', 'CAJA', 'AUXILIAR'],
  // Parqueadero: cobro por tiempo; el ASESOR/recepción recibe y cobra.
  PARQUEADERO: ['ADMIN', 'RECEPCIONISTA', 'ASESOR', 'CAJA', 'AUXILIAR'],

  // ---- Verticales completadas 28/10/2026 ----
  GIMNASIO: ['ADMIN', 'RECEPCIONISTA', 'PROFESIONAL', 'CAJA', 'AUXILIAR'],
  TALLER_MECANICO: ['ADMIN', 'RECEPCIONISTA', 'PROFESIONAL', 'CAJA', 'AUXILIAR'],
  VETERINARIA: ['ADMIN', 'RECEPCIONISTA', 'PROFESIONAL', 'CAJA', 'AUXILIAR'],
  LAVANDERIA: ['ADMIN', 'RECEPCIONISTA', 'ASESOR', 'CAJA', 'AUXILIAR'],
  ASADERO: ['ADMIN', 'CAJA', 'MESERO', 'COCINERO'],
  BAR: ['ADMIN', 'CAJA', 'MESERO', 'COCINERO'],
  PIZZERIA: ['ADMIN', 'CAJA', 'MESERO', 'COCINERO'],
  // Financiera / créditos: analista (estudia y solicita), cobrador (su cartera)
  // y caja (desembolsos y abonos en oficina).
  FINANCIERA: ['ADMIN', 'ANALISTA', 'COBRADOR', 'CAJA'],
  // Inmobiliaria: asesor (gestiona inmuebles y prospectos) y recepcionista.
  INMOBILIARIA: ['ADMIN', 'ASESOR', 'RECEPCIONISTA'],
};

// Retail de mostrador: comparten el mismo set.
const RETAIL_ROLES = ['ADMIN', 'CAJA', 'ASESOR', 'BODEGUERO', 'RECEPCIONISTA'];
[
  'COMERCIO',
  'SUPERMERCADO',
  'DROGUERIA',
  'FRUVER',
  'FLORISTERIA',
  'CAFETERIA',
  'CARNICERIA',
  'ROPA',
  'CALZADO',
  'FERIA',
  'PANALERIA',
  'PANADERIA',
  'PESCADERIA',
  'LICORERA',
  'PAPELERIA',
  'PETSHOP',
  'FERRETERIA',
  'TECNOLOGIA',
  'ACCESORIOS',
].forEach((t) => {
  ROLES_BY_TYPE[t] = RETAIL_ROLES;
});

const DEFAULT_ROLES = ['ADMIN', 'ASESOR', 'CAJA', 'BODEGUERO', 'RECEPCIONISTA'];

/**
 * IDs de rol que se pueden asignar en un tipo de negocio (para el dropdown).
 * @param {string} type tipo de empresa (company.type)
 */
// `override` opcional: roles configurados en BD para el tipo
// (company.typeRoles). Si no viene, usa el mapa por defecto del código.
export function assignableRolesForType(type, override) {
  const base =
    Array.isArray(override) && override.length
      ? override
      : ROLES_BY_TYPE[type] || DEFAULT_ROLES;
  // CONTADOR es transversal: cualquier negocio puede invitar a su contador
  // (accede a la sección Contabilidad). Se ofrece siempre, al final.
  return base.includes('CONTADOR') ? base : [...base, 'CONTADOR'];
}

/**
 * Nombre visible de un rol, adaptado al tipo de negocio.
 * @param {string} roleId  valor del enum (p. ej. 'PROFESIONAL')
 * @param {object} company empresa actual (para leer su terminología)
 */
export function roleLabel(roleId, company) {
  if (!roleId) return '';
  if (VERTICAL_LABELED.has(roleId)) {
    const t = getTerms(company);
    return t.attendant || BASE_LABELS[roleId] || roleId;
  }
  return BASE_LABELS[roleId] || roleId.replace(/_/g, ' ');
}
