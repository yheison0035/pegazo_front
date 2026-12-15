// Etiquetas y estilos del vertical INMOBILIARIA (compartido entre páginas).

export const PROPERTY_KINDS = [
  { id: 'APARTAMENTO', name: 'Apartamento' },
  { id: 'APARTAESTUDIO', name: 'Apartaestudio' },
  { id: 'CASA', name: 'Casa' },
  { id: 'LOCAL', name: 'Local' },
  { id: 'OFICINA', name: 'Oficina' },
  { id: 'BODEGA', name: 'Bodega' },
  { id: 'LOTE', name: 'Lote' },
  { id: 'FINCA', name: 'Finca' },
  { id: 'CONSULTORIO', name: 'Consultorio' },
  { id: 'OTRO', name: 'Otro' },
];

export const PROPERTY_OPERATIONS = [
  { id: 'VENTA', name: 'Venta' },
  { id: 'ARRIENDO', name: 'Arriendo' },
  { id: 'VENTA_ARRIENDO', name: 'Venta y arriendo' },
];

export const PROPERTY_STATUSES = [
  { id: 'DISPONIBLE', name: 'Disponible' },
  { id: 'RESERVADO', name: 'Reservado' },
  { id: 'ARRENDADO', name: 'Arrendado' },
  { id: 'VENDIDO', name: 'Vendido' },
  { id: 'INACTIVO', name: 'Inactivo' },
];

export const PROPERTY_STATUS_STYLES = {
  DISPONIBLE: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  RESERVADO: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  ARRENDADO: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  VENDIDO: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  INACTIVO: 'bg-gray-100 text-gray-600 ring-gray-500/20',
};

export const LEAD_STAGES = [
  { id: 'NUEVO', name: 'Nuevo' },
  { id: 'CONTACTADO', name: 'Contactado' },
  { id: 'VISITA', name: 'Visita' },
  { id: 'OFERTA', name: 'Oferta' },
  { id: 'CIERRE', name: 'Cierre' },
  { id: 'PERDIDO', name: 'Perdido' },
];

export const LEAD_STAGE_STYLES = {
  NUEVO: 'bg-gray-100 text-gray-700 ring-gray-500/20',
  CONTACTADO: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  VISITA: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  OFERTA: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  CIERRE: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  PERDIDO: 'bg-rose-50 text-rose-700 ring-rose-600/20',
};

export const LEAD_INTERESTS = [
  { id: 'COMPRA', name: 'Compra' },
  { id: 'ARRIENDO', name: 'Arriendo' },
];

const label = (list, id) => list.find((x) => x.id === id)?.name || id || '—';
export const kindLabel = (id) => label(PROPERTY_KINDS, id);
export const operationLabel = (id) => label(PROPERTY_OPERATIONS, id);
export const propertyStatusLabel = (id) => label(PROPERTY_STATUSES, id);
export const leadStageLabel = (id) => label(LEAD_STAGES, id);
export const leadInterestLabel = (id) => label(LEAD_INTERESTS, id);

// Roles que pueden crear/editar en el vertical inmobiliario.
export const INMO_WRITE_ROLES = [
  'SUPER_ADMIN',
  'ADMIN',
  'RECEPCIONISTA',
  'ASESOR',
];
export const INMO_DELETE_ROLES = ['SUPER_ADMIN', 'ADMIN'];
