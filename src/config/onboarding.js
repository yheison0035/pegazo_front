// Asistente de alta ("arma tu CRM"): a partir de unas pocas preguntas, calcula el
// tipo de negocio, el set EXACTO de módulos (sin huecos) y unos flags de config.
// Es híbrido: paso 1 identifica la vertical (base de módulos curada), paso 2 la
// afina con preguntas de sí/no. El resultado se guarda al crear la empresa, así
// el tenant nace configurado y el equipo sabe qué necesita el cliente.
//
// Reutiliza el grafo de dependencias: el set final SIEMPRE pasa por
// pruneOrphanModules, así nunca queda un módulo huérfano (p. ej. Devoluciones
// sin POS). Es una función PURA (sin red ni estado): fácil de testear y de usar
// tanto en el wizard del front como para validar en el backend.

import { BUSINESS_TYPES } from './businessTypes';
import { MODULE_KEYS, pruneOrphanModules } from './modules';

// Paso 1 — familias para clasificar rápido. Cada familia agrupa verticales
// reales (claves de BUSINESS_TYPES). El cliente elige familia y luego su vertical.
export const ONBOARDING_FAMILIES = [
  {
    key: 'retail',
    label: 'Vendo productos en un local o mostrador',
    help: 'Tiendas, minimercados, ropa, calzado, droguerías, ferreterías…',
    types: [
      'COMERCIO', 'SUPERMERCADO', 'DROGUERIA', 'ROPA', 'CALZADO', 'ACCESORIOS',
      'LICORERA', 'PAPELERIA', 'FERRETERIA', 'TECNOLOGIA', 'PETSHOP', 'PANALERIA',
      'FRUVER', 'CARNICERIA', 'PESCADERIA', 'CAFETERIA', 'FLORISTERIA', 'FERIA',
      'CUADROS',
    ],
  },
  {
    key: 'comida',
    label: 'Preparo y vendo comida o bebidas',
    help: 'Restaurantes, comidas rápidas, asaderos, bares, pizzerías, panaderías.',
    types: ['RESTAURANTE', 'COMIDA_RAPIDA', 'ASADERO', 'BAR', 'PIZZERIA', 'PANADERIA'],
  },
  {
    key: 'servicios',
    label: 'Ofrezco servicios con cita o turno',
    help: 'Barberías, estética, odontología, veterinaria, gimnasios, talleres, lavado…',
    types: [
      'SERVICIOS', 'BARBERIA', 'ODONTOLOGIA', 'VETERINARIA', 'GIMNASIO',
      'LAVADO_VEHICULOS', 'LAVANDERIA', 'TALLER_MECANICO', 'CANCHAS_SINTETICAS',
    ],
  },
  {
    key: 'mayorista',
    label: 'Distribuyo o vendo a distancia / al por mayor',
    help: 'Distribuidoras, televentas, ecommerce.',
    types: ['DISTRIBUCION', 'DISTRIBUIDORA', 'TELEVENTAS', 'ECOMMERCE'],
  },
  {
    key: 'recurso',
    label: 'Cobro por tiempo o custodia',
    help: 'Parqueaderos, guarda cascos.',
    types: ['PARQUEADERO', 'GUARDA_CASCOS'],
  },
  {
    key: 'financiera',
    label: 'Presto dinero o manejo créditos',
    help: 'Financieras, prestamistas.',
    types: ['FINANCIERA'],
  },
  {
    key: 'inmobiliaria',
    label: 'Arriendo o vendo inmuebles',
    help: 'Inmobiliarias.',
    types: ['INMOBILIARIA'],
  },
];

// Paso 2 — preguntas de refinamiento. Cada una controla módulos y/o un flag de
// config. `when(type, baseSet)` decide si la pregunta aplica. El valor por
// defecto de cada pregunta se deriva de si la vertical ya trae esos módulos
// (así el cliente confirma o recorta en vez de empezar en blanco).
export const ONBOARDING_REFINEMENTS = [
  { key: 'fiado', question: '¿Vendes fiado o a crédito (que te paguen después)?', modules: ['cartera'], when: (t, m) => m.has('sales') },
  { key: 'citas', question: '¿Agendas citas o turnos con tus clientes?', modules: ['services', 'appointments'], when: (t) => !['PARQUEADERO', 'GUARDA_CASCOS', 'FINANCIERA', 'INMOBILIARIA'].includes(t) },
  { key: 'loyalty', question: '¿Quieres fidelizar clientes con puntos o visitas?', modules: ['loyalty'], flag: 'loyaltyEnabled', when: (t, m) => m.has('customers') },
  { key: 'compras', question: '¿Le compras mercancía a proveedores y controlas las compras?', modules: ['providers', 'purchases'], when: (t, m) => m.has('inventory') },
  { key: 'insumos', question: '¿Produces con recetas o insumos (materia prima)?', modules: ['supplies'], when: (t, m) => m.has('inventory') },
  { key: 'cotizaciones', question: '¿Pasas cotizaciones antes de vender?', modules: ['quotes'], when: (t, m) => m.has('sales') },
  { key: 'devoluciones', question: '¿Recibes devoluciones o manejas garantías?', modules: ['returns'], when: (t, m) => m.has('sales') },
  { key: 'caja', question: '¿Abres y cierras caja por turno?', modules: ['cash'], flag: 'requireCashOpen', when: (t, m) => m.has('sales') },
  { key: 'gastos', question: '¿Quieres registrar gastos y cuentas por pagar?', modules: ['expenses', 'payables'], when: () => true },
  { key: 'online', question: '¿Quieres vender también por internet (tienda online)?', flag: 'websiteWanted', when: () => true },
  { key: 'contabilidad', question: '¿Necesitas contabilidad o facturación electrónica (DIAN)?', flag: 'accountingEnabled', when: () => true },
];

const ORDER = new Map(MODULE_KEYS.map((k, i) => [k, i]));
function orderModules(mods) {
  return [...mods].sort(
    (a, b) => (ORDER.has(a) ? ORDER.get(a) : 999) - (ORDER.has(b) ? ORDER.get(b) : 999),
  );
}

// Tipo válido o COMERCIO por defecto.
function safeType(type) {
  return type && BUSINESS_TYPES[type] ? type : 'COMERCIO';
}

// Refinamientos aplicables a una vertical, con su valor por defecto (según si la
// base ya incluye esos módulos). Lo usa el wizard para pintar el paso 2.
export function refinementsFor(type) {
  const t = safeType(type);
  const base = new Set(BUSINESS_TYPES[t]);
  return ONBOARDING_REFINEMENTS.filter((r) => !r.when || r.when(t, base)).map((r) => ({
    key: r.key,
    question: r.question,
    default: r.modules ? r.modules.every((m) => base.has(m)) : false,
  }));
}

// Núcleo: respuestas -> { type, modules, config }. `modules` es el set EXACTO de
// módulos operativos (sin los siempre-disponibles como bank/settings ni los que
// el menú añade por flag: catalog-web/website/contabilidad). `config` trae los
// flags para la empresa (loyaltyEnabled, requireCashOpen, accountingEnabled,
// websiteWanted). El resultado SIEMPRE queda sin huérfanos (pruneOrphanModules).
export function recommendSetup(answers) {
  const type = safeType(answers && answers.type);
  const base = new Set(BUSINESS_TYPES[type]);
  const set = new Set(base);
  const config = {};
  const given = (answers && answers.refinements) || {};
  for (const r of ONBOARDING_REFINEMENTS) {
    if (r.when && !r.when(type, base)) continue;
    const def = r.modules ? r.modules.every((m) => base.has(m)) : false;
    const ans = r.key in given ? !!given[r.key] : def;
    if (r.modules) {
      if (ans) r.modules.forEach((m) => set.add(m));
      else r.modules.forEach((m) => set.delete(m));
    }
    if (r.flag && ans) config[r.flag] = true;
  }
  const modules = orderModules(pruneOrphanModules([...set]));
  return { type, modules, config };
}
