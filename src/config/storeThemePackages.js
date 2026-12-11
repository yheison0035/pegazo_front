/**
 * Catálogo de PAQUETES DE DISEÑO de la tienda online (distinto de la paleta de
 * color). Son de pago: la empresa los previsualiza y nos contacta para
 * obtenerlos; la activación la hace Pegazo (campo `company.themePackage`).
 *
 * El diseño actual es "default". A medida que montemos temas nuevos (Stitch),
 * se agregan aquí con su demo, descripción y precio. El `id` debe coincidir con
 * el registrado en el storefront (`src/themes/registry.js`).
 */

// Contacto de ventas de Pegazo para "Obtener" un tema.
// TODO(Pegazo): reemplazar por el número/correo real de ventas.
export const PEGAZO_SALES_CONTACT = {
  // WhatsApp en formato internacional sin "+" ni espacios (ej. 57XXXXXXXXXX).
  whatsapp: '',
  email: 'hola@pegazo.co',
};

export const STORE_THEME_PACKAGES = [
  {
    id: 'default',
    name: 'Estándar',
    description: 'El diseño base de tu tienda Pegazo. Incluido en tu plan.',
    tag: 'Incluido',
    // Muestra de colores del tema (solo decorativo en el card).
    preview: ['#0b1e3b', '#123a63', '#d4af37'],
    // demoUrl null = su demostración es tu propia tienda (sin modo preview).
    demoUrl: null,
    price: null,
  },

  // Ejemplo de tema premium (descomenta y ajusta cuando montemos el real):
  // {
  //   id: 'neon',
  //   name: 'Neón',
  //   description: 'Diseño enérgico y oscuro, pensado para marcas jóvenes.',
  //   tag: 'Premium',
  //   preview: ['#09090b', '#22d3ee', '#f472b6'],
  //   demoUrl: null, // null = se previsualiza sobre tu propia tienda (?themePreview=neon)
  //   price: 'Desde $X',
  // },
];
