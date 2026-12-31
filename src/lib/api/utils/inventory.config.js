import { canSeeOldPrice } from '@/hooks/inventory.permissions';
import { isFoodBusiness } from '@/lib/appointmentsAccess';
import {
  getProductFields,
  WEIGHT_UNIT_OPTIONS,
} from '@/config/verticalProfiles';

// Valida las variantes/cantidad de un producto SEGÚN la vertical del negocio.
// - variantType 'color' (televentas, ecommerce, ropa): cada variante necesita
//   color; el nombre del color lo maneja el selector.
// - 'simple' / 'weight' (la mayoría: tienda, droguería, restaurante, peso…): el
//   color NO aplica; solo importa que la cantidad sea válida (0 o más).
// Devuelve { ok, message }.
export function validateProductVariants(variants, usuario) {
  const fields = getProductFields(usuario?.company?.type, usuario?.company?.typeProductFields);
  const vt = fields.variantType; // 'color' | 'weight' | 'simple'
  const list = Array.isArray(variants) ? variants : [];

  if (!list.length) {
    return {
      ok: false,
      message:
        vt === 'color'
          ? 'Agrega al menos un color con su cantidad.'
          : 'Ingresa la cantidad del producto.',
    };
  }

  for (const v of list) {
    const stock = Number(v?.stock);
    if (!Number.isFinite(stock) || stock < 0) {
      return { ok: false, message: 'La cantidad no puede ser negativa.' };
    }
    if (vt === 'color' && !String(v?.color || '').trim()) {
      return { ok: false, message: 'Cada color debe tener su nombre y cantidad.' };
    }
  }

  return { ok: true };
}

// Stock REAL de bodega según el estado del formulario: en productos con
// variantes (color), la suma del stock de todas; en simples/peso, la "Cantidad".
// Se usa para bloquear "Seguir vendiendo sin stock" mientras haya existencias.
export const realStockOfForm = (fd) => {
  const variants = Array.isArray(fd?.variants) ? fd.variants : [];
  if (variants.length) {
    return variants.reduce((sum, v) => sum + (Number(v?.stock) || 0), 0);
  }
  return Number(fd?.stock) || 0;
};

export const getEmptyInventory = () => ({
  sku: '',
  name: '',
  barcode: '',
  description: '',
  color: '',
  stock: 0,
  localId: '',
  providerId: '',
  purchaseTotal: '',
  purchasePrice: '',
  oldPrice: '',
  salePrice: '',
  onlinePrice: '',
  publishInEcommerce: true,
  categoryId: '',
  brandId: '',
  minStock: 0,
  unit: 'UNIDAD',
  trackStock: true,
  allowBackorder: false,
  expiryDate: '',
  lot: '',
  status: 'ACTIVO',
  variants: [],
  features: [],
  specifications: [],
});

export const getFormFieldsInventory = (usuario, opts = {}) => {
  const canOldPrice = canSeeOldPrice(usuario);
  const fields = getProductFields(usuario?.company?.type, usuario?.company?.typeProductFields);
  // La empresa TIENE tienda online solo si está publicada (websiteEnabled) y con
  // dominio cargado (mismo criterio del menú). Si no, no mostramos ningún campo
  // de "tienda online" al crear/editar productos.
  const hasOnlineStore = !!(
    usuario?.company?.websiteEnabled && usuario?.company?.domain
  );
  // "Precio anterior" (tachado) es un concepto de la tienda online, así que solo
  // aplica si además hay tienda.
  const showOldPrice = canOldPrice && fields.oldPrice && hasOnlineStore;

  const vt = fields.variantType; // 'color' | 'weight' | 'simple'

  // Solo en comida tiene sentido elegir si el producto lleva existencias
  // (plato elaborado = sin stock vs. bebida = con stock). En el resto de
  // verticales todo lleva inventario, así que el interruptor se oculta.
  const isFood = isFoodBusiness(usuario);

  // Qué campos ocultar según la vertical (no todos manejan marca, etc.).
  const hidden = new Set();
  if (!isFood) hidden.add('trackStock');
  if (!fields.brand) hidden.add('brandId');
  if (!fields.provider) hidden.add('providerId');
  // El código de barras solo se muestra cuando YA se generó (hay valor). Al
  // crear un producto no existe aún, así que se oculta para evitar confusión;
  // se genera luego con el botón de código de barras en la fila del producto.
  if (!fields.barcode || !opts.barcode) hidden.add('barcode');
  // La unidad de venta (kg/libra/arroba) solo aplica a verticales por peso.
  if (vt !== 'weight') hidden.add('unit');
  // La "Cantidad" fija (disabled) solo se muestra con variantes de color
  // (el total sale de las variantes); en simple/peso, el editor de cantidad
  // reemplaza ese campo.
  if (vt !== 'color') hidden.add('stock');
  if (!fields.expiry) {
    hidden.add('expiryDate');
    hidden.add('lot');
  }

  const list = [
    {
      name: 'name',
      label: 'Nombre del Producto',
      type: 'text',
      required: true,
      disabled: false,
    },
    {
      name: 'barcode',
      label: 'Codigo de barras',
      type: 'text',
      required: false,
      disabled: false,
    },
    {
      name: 'description',
      label: 'Descripción',
      type: 'richtext',
      required: false,
      disabled: false,
    },
    {
      name: 'trackStock',
      label: 'Controlar inventario (existencias)',
      type: 'checkbox',
      required: false,
      helperText:
        'Actívalo para productos con existencias (bebidas, retail). Desactívalo para elaborados al momento sin stock (platos de un menú): se pueden vender siempre.',
    },
    {
      name: 'color',
      label: 'Color',
      type: 'colorSelect',
      required: true,
      disabled: false,
      hideWhen: (fd) => fd.trackStock === false,
    },
    {
      name: 'stock',
      label: 'Cantidad',
      type: 'number',
      required: true,
      disabled: true,
      hideWhen: (fd) => fd.trackStock === false,
    },
    {
      name: 'localId',
      label: 'Local / Punto de Venta',
      type: 'select',
      required: true,
      source: 'locals',
      disabled: false,
    },
    {
      name: 'providerId',
      label: 'Proveedor',
      type: 'select',
      required: true,
      source: 'providers',
      disabled: false,
      // El proveedor solo aplica a productos con existencias (bebidas, insumos).
      hideWhen: (fd) => fd.trackStock === false,
    },
    {
      name: 'purchaseTotal',
      label: 'Precio de compra total',
      type: 'text',
      required: false,
      disabled: false,
      helperText: 'Lo que pagaste por toda la cantidad; calcula el unitario solo.',
      // Un plato elaborado no tiene "precio de compra".
      hideWhen: (fd) => fd.trackStock === false,
    },
    {
      name: 'purchasePrice',
      label: 'Precio de compra unitario',
      type: 'text',
      required: true,
      disabled: false,
      helperText: 'Costo de cada unidad. Se usa para costos y estadísticas.',
      // Un plato elaborado no tiene "precio de compra".
      hideWhen: (fd) => fd.trackStock === false,
    },

    {
      name: 'salePrice',
      label: hasOnlineStore ? 'Precio de venta (tienda física)' : 'Precio de venta',
      type: 'text',
      required: true,
      disabled: false,
      helperText: 'Precio con el que se vende en el punto de venta (POS).',
    },
    // Habilitar el producto en la tienda online: SOLO si la empresa tiene tienda
    // online (publicada + dominio). Al activarlo aparecen los precios online.
    ...(hasOnlineStore
      ? [
          {
            name: 'publishInEcommerce',
            label: 'Habilitar en tienda online',
            type: 'checkbox',
            required: false,
            helperText:
              'Si lo activas, defines el precio para la tienda online (puede ser distinto al físico).',
          },
          {
            name: 'allowBackorder',
            label: 'Seguir vendiendo sin stock (bajo pedido)',
            type: 'checkbox',
            required: false,
            helperText:
              'Permite que la tienda online siga vendiendo este producto cuando el stock llegue a 0 (bajo pedido), sin avisos. Solo se puede activar cuando el stock está en 0: mientras haya existencias se vende con el stock real.',
            hideWhen: (fd) => !fd.publishInEcommerce || fd.trackStock === false,
            // Solo activable sin existencias: con stock real > 0 se bloquea para
            // evitar el estado contradictorio "bajo pedido con stock".
            disableWhen: (fd) => realStockOfForm(fd) > 0,
          },
        ]
      : []),
    ...(showOldPrice
      ? [
          {
            name: 'onlinePrice',
            label: 'Precio de venta (tienda online)',
            type: 'text',
            required: false,
            helperText:
              'Precio que ve el cliente en la tienda online (si lo dejas vacío, usa el de tienda física).',
            hideWhen: (fd) => !fd.publishInEcommerce,
          },
          {
            name: 'oldPrice',
            label: 'Precio anterior (tachado en tienda online)',
            type: 'text',
            required: false,
            helperText:
              'Se muestra tachado junto al precio online para resaltar el descuento.',
            hideWhen: (fd) => !fd.publishInEcommerce,
          },
        ]
      : []),
    {
      name: 'categoryId',
      label: 'Categoría',
      type: 'select',
      required: true,
      source: 'categories',
      disabled: false,
    },
    {
      name: 'brandId',
      label: 'Marca',
      type: 'select',
      required: true,
      source: 'brands',
      disabled: false,
    },
    {
      name: 'minStock',
      label: 'Alerta de stock bajo (opcional)',
      type: 'number',
      required: false,
      disabled: false,
      hideWhen: (fd) => fd.trackStock === false,
    },
    {
      name: 'unitId',
      label: 'Unidad de medida',
      type: 'select',
      required: false,
      source: 'unitsOfMeasure',
      defaultOptionName: 'UNIDAD',
      disabled: false,
    },
    {
      name: 'expiryDate',
      label: 'Fecha de vencimiento',
      type: 'date',
      required: false,
      disabled: false,
    },
    {
      name: 'lot',
      label: 'Lote',
      type: 'text',
      required: false,
      disabled: false,
    },
    {
      name: 'status',
      label: 'Estado',
      type: 'select',
      required: true,
      options: [
        { id: 'ACTIVO', name: 'ACTIVO' },
        { id: 'INACTIVO', name: 'INACTIVO' },
      ],
      disabled: false,
    },
  ];

  return list
    .filter((f) => !hidden.has(f.name))
    .map((f) => {
      // El campo 'color' se transforma según el tipo de variante de la vertical.
      if (f.name === 'color') {
        if (vt === 'color') {
          return {
            ...f,
            type: 'colorSelect',
            label: fields.size ? 'Colores y tallas' : 'Colores y stock',
          };
        }
        return {
          ...f,
          type: 'variantQty',
          label: 'Cantidad',
          required: true,
          weight: vt === 'weight',
        };
      }
      // Unidad de venta por peso: kg / libra / arroba.
      if (f.name === 'unit' && vt === 'weight') {
        return { ...f, options: WEIGHT_UNIT_OPTIONS };
      }
      return f;
    });
};

export const getHeaderTableInventory = (usuario) => {
  const canOldPrice = canSeeOldPrice(usuario);
  const fields = getProductFields(usuario?.company?.type, usuario?.company?.typeProductFields);
  // "Precio anterior" (tachado) es de la tienda online: solo si la empresa la tiene.
  const hasOnlineStore = !!(
    usuario?.company?.websiteEnabled && usuario?.company?.domain
  );
  const showOldPrice = canOldPrice && fields.oldPrice && hasOnlineStore;
  // "Drive Contenido": subir fotos/videos a la carpeta de Drive del producto.
  // Solo si la empresa tiene la función activa (Company.driveParentFolderId).
  const hasDriveContent = !!usuario?.company?.driveParentFolderId;

  return [
    { name: 'image', title: 'Imagen Principal', show: true, showInput: false },
    { name: 'name', title: 'Nombre del Producto', show: true, showInput: true },
    {
      name: 'driveFolder',
      title: 'Drive Contenido',
      show: hasDriveContent,
      showInput: false,
    },
    {
      name: 'barcode',
      title: 'Codigo de barras',
      show: fields.barcode,
      showInput: fields.barcode,
    },
    { name: 'stock', title: 'Cantidad', show: true, showInput: true },
    // Cantidad para la tienda online (bucket virtual). Solo si la empresa tiene
    // tienda online con dominio montado; de lo contrario la columna no aparece.
    {
      name: 'onlineStock',
      title: 'Cantidad tienda online',
      show: hasOnlineStore,
      showInput: false,
    },
    // Entre "Cantidad tienda online" y "Local": marca, categoría y los tres
    // precios — todos editables con doble clic desde la tabla.
    { name: 'brandId', title: 'Marca', show: true, showInput: false },
    { name: 'categoryId', title: 'Categoría', show: true, showInput: true },
    {
      name: 'salePrice',
      title: hasOnlineStore
        ? 'Precio de venta (tienda física)'
        : 'Precio de venta',
      show: true,
      showInput: true,
    },
    {
      name: 'onlinePrice',
      title: 'Precio de venta (tienda online)',
      show: hasOnlineStore,
      showInput: false,
    },
    {
      name: 'oldPrice',
      title: 'Precio anterior (tachado en tienda online)',
      show: showOldPrice,
      showInput: true,
    },
    {
      name: 'localId',
      title: 'Local / Punto de Venta',
      show: true,
      showInput: true,
    },
    {
      name: 'providerId',
      title: 'Proveedor',
      show: fields.provider,
      showInput: fields.provider,
    },
    {
      name: 'purchasePrice',
      title: 'Precio de Compra',
      show: false,
      showInput: false,
    },
    { name: 'status', title: 'Estado', show: true, showInput: true },
    {
      name: 'stockRequestPending',
      title: 'Estado de stock',
      show: true,
      showInput: false,
    },
    {
      name: 'updatedAt',
      title: 'Última Actualización',
      show: false,
      showInput: false,
    },
    {
      name: 'lastAudit',
      title: 'Última modificación',
      show: true,
      showInput: false,
    },
  ];
};

export const viewModalConfig = (usuario) => {
  const hasOnlineStore = !!(
    usuario?.company?.websiteEnabled && usuario?.company?.domain
  );
  const showOldPrice = canSeeOldPrice(usuario) && hasOnlineStore;

  return {
    title: 'Detalles del Producto',
    subtitle: 'Información completa del producto',
    columns: 3,
    sections: [
      {
        fields: [
          { name: 'name', label: 'Nombre del Producto' },
          { name: 'barcode', label: 'Código de barras' },
          { name: 'status', label: 'Estado', type: 'status' },
          { name: 'description', label: 'Descripción' },
        ],
      },

      {
        fields: [
          { name: 'salePrice', label: 'Precio de Venta' },
          ...(showOldPrice
            ? [
                {
                  name: 'oldPrice',
                  label: 'Precio de Venta (Anteriormente)',
                },
              ]
            : []),
          { name: 'stock', label: 'Cantidad Total' },
          { name: 'createdAt', label: 'Fecha de Creación', type: 'date' },
          { name: 'updatedAt', label: 'Última Actualización', type: 'date' },
        ],
      },

      {
        fields: [
          { name: 'category.name', label: 'Categoría' },
          { name: 'brand.name', label: 'Marca' },
          { name: 'provider.name', label: 'Proveedor' },
          { name: 'local.name', label: 'Local / Punto de Venta' },
        ],
      },
    ],
    showComments: false,
  };
};
