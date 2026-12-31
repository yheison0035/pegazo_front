// Perfil de campos por vertical: qué campos de PRODUCTO aplican a cada tipo de
// negocio. Junto con `businessTypes.js` (módulos del menú) y `terminology.js`
// (vocabulario), estos tres archivos definen cada vertical. Buenas prácticas:
// un solo lugar por concern, y el resto usa el DEFAULT.
//
//  - brand       : marca (laboratorio en droguería, marca de ropa/producto)
//  - provider    : proveedor
//  - barcode     : código de barras
//  - variantType : cómo se maneja la cantidad/variante del producto:
//        'color'  -> color (+ talla en ropa): ropa, ecommerce, televentas
//        'weight' -> cantidad por peso (kg / libra / arroba): carnicería, fruver, súper
//        'simple' -> solo cantidad (unidad): droguería, tienda, restaurante, servicios…
//  - size        : talla (solo ropa; requiere variantType 'color')
//  - category    : categoría
//  - oldPrice    : precio anterior (promociones)
//  - expiry      : vencimiento + lote (droguería / perecederos)

const DEFAULT_PRODUCT_FIELDS = {
  brand: true,
  provider: true,
  barcode: true,
  variantType: 'simple',
  size: false,
  category: true,
  oldPrice: true,
  expiry: false,
};

// Solo se declara lo que difiere del DEFAULT.
// Nota: las verticales retail de producto usan variantType 'color' para poder
// vender el MISMO producto en varios colores (p. ej. un peluche en 4 colores),
// cada uno con su stock y su código de barras. Un producto de un solo color
// simplemente tiene una variante (sigue funcionando como antes).
const PRODUCT_FIELDS_BY_TYPE = {
  // Retail genérico: cantidad simple (una tienda estándar no siempre vende por
  // color). Si un negocio necesita colores, el POS, el catálogo y el código de
  // barras ya los soportan en cuanto un producto tenga variantes de color.
  COMERCIO: {},
  // Accesorios / coleccionables: color (varios colores del mismo producto, p.
  // ej. un peluche en 4 colores), con marca, proveedor, código y precio anterior.
  ACCESORIOS: { variantType: 'color' },
  TELEVENTAS: { variantType: 'color' },
  DISTRIBUCION: {},
  // Distribuidora (masa/alimentos y mayorista por peso): venta por peso con
  // unidad kg / libra / arroba y cantidades con decimales (ej. 2.5 arrobas de
  // masa). Conserva marca/proveedor/código por si distribuye productos de marca.
  DISTRIBUIDORA: { variantType: 'weight' },
  ECOMMERCE: { variantType: 'color' },
  FERIA: {},

  // Súper: cantidad, con opción de peso (algunos productos por kg)
  SUPERMERCADO: { variantType: 'weight', expiry: true },
  DROGUERIA: { expiry: true },

  // Ropa: color + talla
  ROPA: { variantType: 'color', size: true },

  // Calzado: color + talla (numérica). Como ropa.
  CALZADO: { variantType: 'color', size: true },

  // Peso (kg / libra / arroba), sin marca ni código
  FRUVER: { brand: false, barcode: false, variantType: 'weight' },
  CARNICERIA: {
    brand: false,
    barcode: false,
    variantType: 'weight',
    expiry: true,
  },

  // Floristería / cafetería: cantidad simple, sin marca
  FLORISTERIA: { brand: false, barcode: false },
  CAFETERIA: { brand: false, provider: false },

  // Servicios: insumos simples sin marca
  SERVICIOS: { brand: false, provider: false, barcode: false, oldPrice: false },
  // Barbería: idéntica a SERVICIOS (antes caía al DEFAULT y mostraba marca,
  // proveedor, código y precio anterior que SERVICIOS oculta).
  BARBERIA: { brand: false, provider: false, barcode: false, oldPrice: false },
  ODONTOLOGIA: { oldPrice: false },

  // Comida: cantidad simple, sin marca/código
  RESTAURANTE: { brand: false, barcode: false, oldPrice: false },
  COMIDA_RAPIDA: { brand: false, provider: false, barcode: false, oldPrice: false },

  // Servicios con agenda/recurso: productos simples (ceras, bebidas, candados)
  LAVADO_VEHICULOS: { brand: false, barcode: false, oldPrice: false },
  CANCHAS_SINTETICAS: { brand: false, barcode: false, oldPrice: false },
  GUARDA_CASCOS: { brand: false, barcode: false, oldPrice: false },

  // Pañalería: variantes por talla/etapa (RN, P, M, G, XG). Usa el mecanismo de
  // color + talla; los productos existentes (variante ÚNICO) siguen funcionando.
  PANALERIA: { variantType: 'color', size: true },

  // ---- Verticales completadas 28/10/2026 ----
  // Panadería: por unidad o por peso (pan por libra); con proveedores y marcas.
  PANADERIA: { variantType: 'weight' },
  // Pescadería: por peso, perecedero, sin marca ni código.
  PESCADERIA: { brand: false, barcode: false, variantType: 'weight', expiry: true },
  LICORERA: {},
  // Papelería / tecnología / ferretería: el mismo artículo suele venir en varios
  // colores o presentaciones → variantes por color.
  PAPELERIA: { variantType: 'color' },
  PETSHOP: { expiry: true, variantType: 'color' },
  FERRETERIA: { variantType: 'color' },
  TECNOLOGIA: { variantType: 'color' },
  // Asadero: comida vendida por porción/peso (pollo por libra, por presa).
  ASADERO: { brand: false, barcode: false, oldPrice: false, variantType: 'weight' },
  BAR: { oldPrice: false },
  PIZZERIA: { brand: false, barcode: false, oldPrice: false },
  GIMNASIO: { oldPrice: false },
  TALLER_MECANICO: { oldPrice: false },
  VETERINARIA: { expiry: true, oldPrice: false },
  LAVANDERIA: { brand: false, barcode: false, oldPrice: false },
};

// `override` opcional: los campos configurados en BD para el tipo
// (company.typeProductFields). Si no viene, usa el mapa por defecto del código.
export function getProductFields(type, override) {
  const byType =
    override && Object.keys(override).length
      ? override
      : PRODUCT_FIELDS_BY_TYPE[type] || {};
  return { ...DEFAULT_PRODUCT_FIELDS, ...byType };
}

// Opciones de unidad de venta según el tipo de variante.
export const WEIGHT_UNIT_OPTIONS = [
  { id: 'UNIDAD', name: 'Unidad' },
  { id: 'KG', name: 'Kilogramo (kg)' },
  { id: 'LIBRA', name: 'Libra (lb)' },
  { id: 'ARROBA', name: 'Arroba (@)' },
];

// Unidades que se venden con decimales (por peso).
export const WEIGHT_UNITS = ['PESO', 'KG', 'LIBRA', 'ARROBA'];

export function unitShortLabel(unit) {
  switch (unit) {
    case 'KG':
    case 'PESO':
      return 'kg';
    case 'LIBRA':
      return 'lb';
    case 'ARROBA':
      return '@';
    default:
      return '';
  }
}
