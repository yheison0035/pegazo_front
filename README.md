# Pegazo — Guía de referencia de la plataforma

> **Qué es este documento.** Un inventario vivo de **todo lo que contiene Pegazo**: módulos, verticales, integraciones y el flujo de la tienda online. Sirve como base de conocimiento para crear contenido (blog, landing, soluciones, material comercial) sin inventar funciones ni prometer lo que no existe. Cuando integremos algo nuevo, **se actualiza aquí** (hay una sección "Cómo mantener este documento" al final).
>
> Regla de oro para contenido: **SEO honesto**. Solo se describe lo que Pegazo ya hace; lo que está en camino se marca como tal (ej. factura electrónica DIAN, recaudo de canon inmobiliario).

---

## 1. Qué es Pegazo

Pegazo es una **plataforma de gestión todo-en-uno en la nube para negocios en Colombia**: punto de venta (POS), inventario, clientes y fiado, caja, finanzas, contabilidad y tienda online, en un solo lugar, desde el computador, la tablet o el celular, sin instalar nada.

Su diferencial central: **se adapta al tipo de negocio**, no al revés. Al registrarse, el dueño elige su vertical (tienda, restaurante, barbería, droguería, inmobiliaria, financiera…) y Pegazo muestra **solo los módulos y el vocabulario que ese negocio necesita** (en un restaurante el inventario se llama "Menú", en una droguería "Medicamentos"; una barbería ve Citas y Comisiones; una inmobiliaria ve Inmuebles y Prospectos, no Caja).

Es **multi-empresa** (cada empresa es un tenant aislado por `companyId`) y **multi-sede** (cada local por `localId`). La plataforma la administra un super-admin que da de alta empresas, asigna plan y habilita módulos/tienda.

### Arquitectura (3 repos)

| Repo | Qué es | Stack | Despliegue |
|---|---|---|---|
| `pegazo_back` (`~/admin_europeatvstore_back`) | API / backend | NestJS + Prisma (PostgreSQL), JWT | Railway |
| `pegazo_front` (`~/admin_europeatvstore`) | CRM / panel del negocio | Next.js (App Router) | Vercel · pegazo.co |
| `pegazo_tienda` (`~/europeatvstore`) | Tienda online pública (storefront) | Next.js 16 + React 19 | Vercel (dominio por empresa; ej. europeatvstore.com) |

El CRM y la tienda consumen el mismo backend. La tienda identifica a la empresa por el **dominio** (cabecera `X-Website-Domain`); el CRM, por el JWT del usuario.

---

## 2. El sistema de verticales (el corazón de Pegazo)

Cada empresa tiene un `type` (BusinessType). Ese tipo define **qué módulos ve** y **con qué palabras**. La configuración vive en tres capas:

1. **Backend — `BusinessTypeConfig`** (tabla, sembrada desde `business-types.seed.ts`): es la **fuente de verdad**. Guarda por tipo: `label`, `modules[]`, `terminology`, `productFields`, `roles[]`, `defaults` (si exige abrir caja, horario, loyalty) y `storefront` (modos de entrega y layout del catálogo). La plataforma puede editarla sin tocar código.
2. **Frontend CRM — `src/config/`**: `businessTypes.js` (módulos por tipo), `terminology.js` (vocabulario), `verticalProfiles.js` (campos de producto), `roleLabels.js`, `planFeaturesByType.js`, `navigation.js` (menú), `modules.js`. Es el respaldo si la BD no trae config.
3. **Override por empresa**: `Company.enabledModules` manda sobre todo. Es la lista de módulos **a la medida** de esa empresa: la fija la plataforma (activar/desactivar módulos a una empresa puntual) **o el propio cliente al registrarse** (el asistente «arma tu CRM», ver más abajo, guarda ahí su elección). Si está vacía, el negocio usa los módulos de su vertical.

El menú se arma en `src/hooks/useNavigation.js` a partir de una **base efectiva** (los módulos a medida de `enabledModules` si los hay; si no, los de la vertical) sobre la que —**en ambos modos, por igual**— añade los **siempre disponibles** (`settings`, `bank`) y activa **dinámicamente** según el estado real de la empresa: `layaway` (plan separe, si vende productos POS), `catalog-web` (catálogo web, si maneja inventario y no agenda), **Tienda online + Pedidos** (solo si `websiteEnabled` + `domain`), **Contabilidad** (si `accountingEnabled`), **Facturación/Nómina electrónica** (si `einvoicingReleased`). Así un negocio «a medida» nunca pierde el banco, el catálogo web ni la contabilidad por no haberlos marcado uno a uno. Además **poda los módulos huérfanos**: nunca muestra un módulo cuyo módulo del que depende está oculto (p. ej. Devoluciones sin el POS, Marcas sin Inventario), según el grafo `MODULE_DEPENDENCIES` de `config/modules.js`. El plan **no oculta**: marca el módulo con candado para ofrecer el upgrade (en modo a medida no aplica candado: el cliente ya eligió su set).

### Verticales disponibles (BusinessType completo, ~41)

Agrupados por familia. Entre paréntesis, lo distintivo de cada uno.

- **Retail de mostrador** (POS + inventario + fiado + devoluciones): `COMERCIO`, `SUPERMERCADO`, `DROGUERIA`, `ROPA`, `CALZADO`, `ACCESORIOS` (peluches, figuras, llaveros, coleccionables), `LICORERA`, `PAPELERIA`, `FERIA`, `PETSHOP` (+loyalty), `PANALERIA` (+loyalty).
- **Retail con cotización/garantía**: `TECNOLOGIA` (celulares y electrónica: +cotizaciones +devoluciones por garantía), `FERRETERIA` (+cotizaciones).
- **Perecederos por peso** (sin marcas ni devoluciones): `FRUVER`, `CARNICERIA`, `PESCADERIA`, `CAFETERIA`.
- **Comida con salón + cocina** (mesas + comandas/KDS): `RESTAURANTE`, `COMIDA_RAPIDA`, `ASADERO`, `BAR`, `PIZZERIA`.
- **Producción / panadería** (insumos + recetas): `PANADERIA`, `DISTRIBUIDORA` (mayorista que produce y distribuye).
- **Servicios con agenda** (servicios + citas + comisiones): `SERVICIOS`, `BARBERIA`, `GIMNASIO` (+membresías), `LAVADO_VEHICULOS`, `LAVANDERIA`, `TALLER_MECANICO` (+cotizaciones), `CANCHAS_SINTETICAS` (+membresías, recurso por hora).
- **Salud** (+historia clínica): `ODONTOLOGIA`, `VETERINARIA`.
- **Canales de venta remota / B2B**: `TELEVENTAS`, `ECOMMERCE`, `DISTRIBUCION`.
- **Cobro por un solo punto** (sin "Realizar factura" ni caja suelta): `PARQUEADERO` (módulo `parking`: ingreso/salida con tarifa), `GUARDA_CASCOS` (módulo `storage`: custodia + lavado).
- **Financiera** (`FINANCIERA`): todo gira sobre el préstamo (`prestamos`); sin inventario, ventas ni cartera.
- **Inmobiliaria** (`INMOBILIARIA`): dominio propio (inmuebles + propietarios + prospectos); sin inventario, ventas ni caja.
- **Arte y cuadros** (`CUADROS`): venta por catálogo (lienzos, fotos personalizadas, imágenes religiosas, abstractos) con POS, proveedores y **blog** propio de la tienda; la tienda online y su checkout (p. ej. por WhatsApp) se habilitan por empresa.
- Otros con etiqueta propia: `ZORVEX`.

### Alta self-service: el asistente «arma tu CRM»

> **Para marketing — dos formas de registrarse, misma experiencia.** El cliente puede crear su cuenta por donde le quede más cómodo: **(1) desde la página** (`/register` en pegazo.co) o **(2) por el chat de WhatsApp** del bot. En ambos casos responde unas preguntas, el sistema le **arma el CRM a su medida**, le **crea la cuenta y le entrega sus accesos** (link + credenciales) al instante, y al entrar ve lo mismo: su CRM listo, que activa con el primer pago. Es exactamente la misma lógica por los dos canales.

El registro (`/register`, repo CRM) **no es un formulario con un `select` de tipo**: es un **asistente guiado determinista (sin IA)** con el que el propio cliente arma su CRM a la medida, y la cuenta se **autoprovisiona** (crea credenciales + empresa) sin que el equipo intervenga. Flujo en 3 pasos + resumen en vivo:

1. **Familia** — «¿a qué se dedica tu negocio?» (7 familias que agrupan todas las verticales).
2. **Rubro** — la vertical concreta dentro de esa familia (define la base de módulos curada).
3. **Ajustes** — preguntas de sí/no que afinan el set: fiado (`cartera`), citas (`services`+`appointments`), fidelización (`loyalty` + `loyaltyEnabled`), compras a proveedor (`providers`+`purchases`), insumos/recetas (`supplies`), cotizaciones (`quotes`), devoluciones (`returns`), caja por turno (`cash` + `requireCashOpen`), gastos y cuentas por pagar (`expenses`+`payables`), vender por internet (flag `websiteWanted`), contabilidad/DIAN (flag `accountingEnabled`). El valor por defecto de cada ajuste se deriva de si la vertical ya trae esos módulos.

El motor es una **función pura** `recommendSetup(answers) → { type, modules, config }` en `src/config/onboarding.js` (`ONBOARDING_FAMILIES`, `ONBOARDING_REFINEMENTS`, `refinementsFor`). El set resultante **siempre pasa por `pruneOrphanModules`** (nunca queda un módulo huérfano). Al enviar, el registro manda `enabledModules` (el set a medida) + los flags; el backend (`registerBusiness` en `auth.service.ts`) lo **sanea** (`sanitizeEnabledModules`: descarta claves desconocidas, deduplica y vuelve a podar) y lo guarda en la empresa, junto a un objeto `Company.onboarding` (JSON) con el interés en tienda online y la marca de tiempo. Así, **al nacer, el tenant ya sabe exactamente qué necesita el cliente** y el equipo solo ajusta después lo que queda fuera del bot (tienda online, diseño, pasarela de pagos, notificaciones de transferencias). Diseño y motor documentados en `src/config/ONBOARDING.md`; validado por tests (`onboarding.test.js`, `verticals.test.js`, `sanitize-modules.util.spec.ts`).

**Activación por pago.** Al entrar, el negocio auto-registrado **ve su CRM completo** armado a su medida, pero **no puede registrar nada** hasta su primer pago. En lugar de un muro, un **banner no bloqueante** lo invita a activarse por el **chat de soporte interno** (y si intenta crear/editar algo, ese chat se abre solo, prellenado, pidiendo los datos del pago). El bloqueo de escrituras lo refuerza el backend (`SubscriptionInterceptor` → `402 REGISTRATION_PENDING`). Ver Fase 6 en `ONBOARDING.md`.

**Mismo asistente por WhatsApp.** El bot de captación (`platform-leads` en el backend) usa el **mismo motor** para armar el CRM y, al terminar, **crea la cuenta igual que el register web** (`selfRegistered`, plan **Órbita** — el único contratable hoy) y **le entrega los accesos por el mismo chat**: link de ingreso (`FRONTEND_URL/login`), correo y una contraseña generada (que el cliente cambia al entrar). Así el cliente puede entrar ya, exactamente como si se hubiera registrado por la web; soporte lo activa con el pago. El motor compartido vive en `platform-leads/onboarding-recommend.ts` (espejo de `recommendSetup` sobre `BUSINESS_TYPE_MODULES`); el mensaje de accesos es `accountReadyReply` en `conversation-engine.ts`. Si el correo ya tuviera cuenta, no duplica: deja el cierre genérico para que una persona ayude.

---

## 3. Módulos del CRM (línea por línea)

Agrupados como los ve el dueño en el menú. No todos los ve cada negocio (depende de su vertical).

### Inicio
- **Dashboard** — resumen del negocio: ventas del día/semana, movimientos, tendencia, alertas, mi rendimiento.

### Ventas
- **Realizar venta (POS)** — cobro en segundos: efectivo, Bancolombia, transferencia, datáfono, Addi o fiado; calcula cambio, descuenta inventario, imprime tirilla (58/80mm) y envía factura por **correo o WhatsApp**.
- **Cotizaciones** — pasa cotización y la convierte en venta al aceptarse.
- **Plan separe (apartados / layaway)** — abonos parciales hasta completar; muestra abonado y saldo.
- **Ventas realizadas** — historial con filtros; ver, imprimir, **enviar factura en PDF por correo**, editar, devolver.
- **Devoluciones** — cambios/anulaciones sin descuadrar caja ni inventario.
- **Caja (arqueo)** — apertura, movimientos (ingreso/egreso), cierre y reapertura; cuadre del día.
- **Métodos de pago** — catálogo configurable por empresa.
- **Cartera / Fiado** — quién debe, cuánto y desde cuándo; abonos, cronograma de cuotas a crédito, recordatorios.
- **Pedidos** — pedidos de la tienda online: fulfillment, estado de envío/guía, confirmación contra entrega.

### Inmobiliaria *(solo INMOBILIARIA)*
- **Inmuebles (`properties`)** — catálogo con fotos, ubicación, área, habitaciones, baños, estrato, precio de venta o canon; estado (disponible/reservado/arrendado/vendido); operación (venta/arriendo/ambas).
- **Propietarios (`property-owners`)** — ficha de cada dueño y los inmuebles que confió.
- **Prospectos (`leads`)** — embudo (nuevo → contactado → visita → oferta → cierre/perdido) con presupuesto, zona, interés y próxima acción; asignable a asesores.
- *En camino: contratos y recaudo de canon.*

### Créditos *(solo FINANCIERA)*
- **Préstamos (`prestamos`)** — producto de crédito (tasa/mora/frecuencia), perfil crediticio por cliente, simulador, solicitud→aprobación→desembolso, abonos (a mora, interés y capital), mora automática con días de gracia, abono a capital, liquidación anticipada, refinanciación, **ruta del cobrador** (cada cobrador ve su cartera y lo que vence hoy), recibos por WhatsApp y reportes de cartera por edades. Amortización SIMPLE (paga diario), FRANCÉS (cuota fija) o ALEMÁN (capital fijo).

### Catálogo / Inventario
- **Inventario (`inventory`)** — productos/artículos con **variantes** (color, talla, peso), stock en tiempo real, bajo stock, vencimientos, edición rápida, restock, import masivo, imágenes (Cloudinary) y carpeta por producto en Google Drive. Se renombra según vertical (Menú, Medicamentos, Prendas…).
- **Catálogo web (`catalog-web`)** — vista pública view-only del inventario para negocios de productos sin agenda.
- **Unidades de medida** — configurables (kg, libra, arroba, unidad…), venta por peso con decimales.
- **Categorías** — con SEO propio.
- **Marcas** — por marca/franquicia/licencia.
- **Proveedores** — directorio.
- **Compras** — entrada de mercancía a proveedor (recepción que sube stock).
- **Insumos y recetas** *(producción/comida)* — materia prima y recetas que consume cada plato/producto.
- **Solicitudes de stock** — baja/ajuste de inventario con aprobación.

### Clientes
- **Clientes (`customers`)** — directorio, lookup, resumen; **fidelización/loyalty** (puntos y recompensas).
- **Segmentos de cliente** — etiquetas/segmentos.
- **Membresías (`memberships`)** — ingreso recurrente (gimnasio, canchas, guarda-cascos) con cobros.
- **Historia clínica (`clinical`)** *(odontología/veterinaria/estética)* — expediente, evoluciones y consentimientos firmados.

### Atención *(servicios/comida/custodia)*
- **Citas (`appointments`)** — agenda, disponibilidad, **booking público por slug**, confirmación del cliente. **Horario de atención por sede** (cada local el suyo; si no, hereda el general) con **días especiales** (cambiar el horario de una fecha puntual —festivo, jornada especial— o cerrarla, sin afectar los demás días); la página de citas respeta ese horario. Botón **Avisar** por cita para mandarle al cliente el recordatorio/confirmación por WhatsApp.
- **Días de descanso** — ausencias y horarios por empleado.
- **Mesas (`mesas`)** + **Cocina (`kitchen`/comandas)** — mesero toma pedido como tarjetas, cocina en KDS, caja cobra toda la mesa en una venta.
- **Parqueadero (`parking`)** / **Guarda-cascos (`storage`)** — ingreso/salida con tarifa dinámica; todo el cobro en un solo punto.

### Finanzas
- **Gastos** y **Categorías de gasto**.
- **Gastos fijos** — recurrentes; al marcarlos pagados crean el gasto.
- **Cuentas por pagar (`payables`)**.
- **Cargos a empleados (`employee-charges`)** — membresía/préstamo/producto descontado al empleado; y sus categorías.
- **Impuestos** — base gravable + IVA (si la empresa es responsable de IVA).
- **Banco (`bank`)** — avisa **consignaciones en tiempo real** (voz + notificación) leyendo el correo del banco (vía Apps Script, token por sede). **Semáforo de salud** del canal, **alertas proactivas** (campana + correo) si deja de recibir o queda con el enlace viejo, y **asistente guiado** con pasos bloqueados que termina en **verificación real** (una transferencia de prueba confirma la conexión).
- **Estadísticas** — dashboards comparativos, valorización de inventario, reporte tributario, rendimiento por vendedor.
- **Facturación electrónica DIAN** y **Nómina electrónica** — *ver integraciones; aparece solo cuando está liberada.*

### Contabilidad *(si `accountingEnabled`)*
- **Resumen contable** y **Activos** (depreciación) — lo que ve el dueño.
- Con contador enlazado: **Plan de cuentas (PUC)**, **Asientos** (partida doble), **Libros** (diario/mayor), **Estados financieros**, **Calendario tributario** (vencimientos por último dígito de NIT, UVT por año).
- El **contador** tiene identidad propia e independiente y un portafolio de empresas enlazadas.

### Administración
- **Usuarios** — empleados con rol y sede; avatares.
- **Sedes/Locales** — multi-sede.
- **Tienda online (`website`)** — config del sitio, banners, textos legales, métodos de pago, envíos, Wompi, pedidos por WhatsApp.
- **Facturación/Suscripción (`billing`)** — plan de la empresa y pagos.
- **Configuración (`settings`)** — marca (tema/color/tipografía), correo propio (SMTP), políticas de caja, loyalty, recordatorios, terminología, **horario de atención por sede (con días especiales)**, **notificaciones de citas/fiado por sede** (recordatorios y confirmaciones, por WhatsApp o correo), perfil fiscal.

---

## 4. La tienda online (storefront `pegazo_tienda`)

Una sola base de código **multi-tenant** que sirve el sitio de cualquier empresa con tienda habilitada. Idioma **es-CO**, moneda **COP** (sin multimoneda/multidioma). Se adapta al vertical igual que el CRM (vocabulario, layout grid o menú, variantes por color/talla/peso, modos de entrega).

- **Páginas**: Home (hero, beneficios, categorías, más vendidos, novedades, ofertas), Categoría (y las virtuales `/novedades`, `/ofertas`, `/mas-vendidos`), Ficha de producto (galería, variantes, specs, modo de uso, FAQ, reseñas, relacionados), Carrito (drawer), Checkout, Resultado de pago, Confirmar pedido, Mi cuenta (compras, favoritos, datos, direcciones), páginas legales, y **Blog propio de la tienda** (`/blog` + artículo por `slug`) cuando la empresa lo activa (`WebsiteSetting.blogEnabled`). *(Distinto del blog de marketing de Pegazo en `pegazo.co/blog`.)*
- **Compra**: navegar/buscar (buscador con recientes + voz) → producto → carrito → checkout (datos + entrega + pago) → pedido en el backend. **Entrega** según config: envío nacional (cotización por transportadora), domicilio local, recoger en tienda o mesa. **Pago**: contra entrega (COD) o en línea con **Wompi por empresa** (Tarjeta, PSE, Nequi, Daviplata; el dinero cae en el banco de cada empresa), con descuento opcional por prepago.
- **Cuenta del comprador**: registro/login propio + **Google**; favoritos, direcciones, seguimiento de pedido (nº + cédula, línea de tiempo de 7 estados) y confirmación contra entrega por enlace de WhatsApp/correo.
- **SEO/infra**: metadata y **JSON-LD** por vertical (Store/Restaurant/Pharmacy…, Product con oferta/envío/retracto, FAQPage, BreadcrumbList, AggregateRating solo con reseñas reales), sitemap dinámico, robots, **Google Merchant feed** (XML), **PWA** instalable con Web Push, banner de consentimiento de cookies. Branding y tema por empresa; modo edición in-situ para el dueño.

---

## 5. Integraciones y características transversales

- **Correo**: SMTP (nodemailer; global o propio de la empresa) con fallback a **Resend/Brevo** por HTTP. Envía facturas, OTP, recordatorios.
- **WhatsApp**: Cloud API de Meta (OTP por plantilla; facturas y recordatorios por enlace). Indicativo Colombia automático. **Citas**: el dueño manda el recordatorio/confirmación al cliente con el botón **Avisar** (abre WhatsApp con el mensaje escrito), y configura por sede qué avisos quiere (recordatorios/confirmaciones, WhatsApp o correo). *En camino:* envío **automático** desde el número central de Pegazo (recordatorio 24 h antes, confirmación 1 h antes); requiere las plantillas aprobadas por Meta.
- **Factura en PDF**: generada con **pdfmake** (sin navegador). Replica la tirilla POS: logo, datos de empresa/local, régimen de IVA, sello de plan separe, método de pago, vendedor, cliente, ítems, totales (abonado/saldo), **QR de verificación** (`pegazo.co/verifyCodeSale`) y pie legal. El logo y el QR se incrustan como imagen; el correo muestra el logo del local que la envía.
- **Facturación y Nómina electrónica DIAN**: vía una **Pegazo Fiscal API externa** (Pegazo actúa como Proveedor Tecnológico). Factura, notas crédito/débito, nómina, representación gráfica y CUFE/QR los entrega esa API. Distingue habilitación (sandbox) vs producción. *Se libera por empresa cuando el certificado del PT está cargado.*
- **Pagos**: **Wompi** para la suscripción de Pegazo y para la tienda de cada empresa (firma de integridad, webhook, confirmación).
- **Imágenes**: **Cloudinary**. **Google Drive**: carpeta automática por producto. **QR**: servicio externo `api.qrserver.com`.
- **Tiempo real**: SSE (no WebSocket) + sondeo para la campana de notificaciones. **Web Push** (VAPID) en la PWA.
- **Funciona en cualquier dispositivo**: el CRM es **responsivo** (computador, tablet y celular); POS, estadísticas, citas y configuración se adaptan a la pantalla sin perder funciones. Es una **PWA** instalable.
- **Plataforma (super-admin)**: alta de empresas, planes y gates de módulos por plan, cupones, comunicados segmentados, soporte (hilo por empresa), auditoría, impersonación ("entrar como" empresa), cobros/renovaciones, generación automática de descripciones de producto.
- **Seguridad**: JWT con rol y sede **releídos de la BD en cada request** (los cambios de rol y la **suspensión por impago** aplican al instante); rate limiting; interceptor que corta el acceso a empresas con suscripción vencida.
- **Tema de temporada (navidad)**: un único interruptor `src/config/seasonal.js` (`NAVIDAD`) enciende/apaga la ambientación en toda la app. Componentes reutilizables en `src/components/seasonal/`: `SnowField` (nevada CSS pura, determinista para no romper la hidratación, `pointer-events-none`, respeta `prefers-reduced-motion`; props `count`, `fixed`, `color`, `glow`), `ChristmasGlow` (luces bokeh difusas rojo/verde/dorado) y `SantaHat` (gorro de Navidad en SVG para posar sobre un logo). Se aplica en landing (nieve global que cae **también sobre el header sticky**, luces en hero y bandas oscuras, gorro en el logo), login (nieve + gorro en el logo + píldora «Felices fiestas») y dentro del CRM (nieve sutil en el área de contenido + saludo en el sidebar). Apagar la temporada = poner `NAVIDAD = false`.

### Roles
`SUPER_PLATFORM_ADMIN` (plataforma), `SUPER_ADMIN`/`ADMIN`/`COORDINADOR` (dueño/gestión), `ASESOR`, `AUXILIAR`, `BODEGUERO`, `VENTAS`, `CAJA`, `RECEPCIONISTA`, `BARBERO`/`PROFESIONAL`, `MESERO`, `COCINERO`, `COBRADOR`, `ANALISTA`, `CONTADOR` (independiente).

---

## 6. Contenido y SEO (para marketing)

- **Blog**: `src/content/blog/posts.js` (CRM). Cada post: `slug`, `title`, `description`, `keywords`, `date`, `intro`, `sections[{h2, body[], list?}]`, `faq[]`, y `solutions[]` (enlaza a páginas de solución). Motor genera metadata, JSON-LD (BlogPosting + Breadcrumb + FAQPage), enlaces internos y sitemap. Publica en `pegazo.co/blog/<slug>`.
- **Soluciones (landing SEO por vertical/keyword)**: `src/content/landings/solutions.js`. Cada una: `slug`, `eyebrow`, `metaTitle`, `h1`, `metaDescription`, `keywords`, `intro`, `features[[título,desc]]`, `closing`, `faq[[q,a]]`, `related[]`. Publica en `pegazo.co/soluciones/<slug>`; entra sola al índice `/soluciones` y al sitemap.
- Regla: **cada página es única** (Google penaliza contenido duplicado). Vocabulario y ejemplos específicos de cada negocio.

---

## 7. Estrategia de venta (playbook comercial)

> Cómo vender Pegazo. Basado en lo que el producto **ya hace** (nada de prometer lo que no existe). Útil para el equipo comercial, los guiones de video y los anuncios.

### 7.1 La propuesta de valor en una frase

**"Pegazo se adapta a tu negocio, no tu negocio a Pegazo."** Un solo sistema en la nube que reemplaza POS + inventario + CRM + cartera + citas + contabilidad + tienda online, y que al registrarte se **arma a la medida** de tu rubro (muestra solo lo que usas, con tu vocabulario).

Pitch de ascensor (15 s): *"¿Todavía llevas las ventas en cuaderno o en varios programas sueltos? Con Pegazo manejas ventas, inventario, fiado, caja, citas y hasta tu tienda online desde una sola cuenta, en el celular o el computador. Y no te toca amoldarte a un sistema genérico: tú eliges tu tipo de negocio y Pegazo se arma solo para ti. Te creo la cuenta en minutos."*

### 7.2 A quién le vendemos (perfiles)

Dueños de micro y pequeñas empresas en Colombia que hoy usan cuaderno, Excel, WhatsApp suelto o un POS genérico que no encaja. Por rubro (lista completa de verticales en §2):

- **Retail de mostrador** (tiendas, supermercados, droguerías, ropa, calzado, licoreras): dolor = inventario descuadrado, fiado sin control, no saben qué les deja plata.
- **Comida** (restaurantes, asaderos, comidas rápidas, bares, panaderías): dolor = mesas y comandas en papel, insumos sin control, hora pico lenta.
- **Servicios con agenda** (barberías, salones, spa, lavaderos, talleres, gimnasios, canchas): dolor = citas por WhatsApp sin orden, comisiones a mano, clientes que no vuelven.
- **Salud** (odontología, veterinaria, estética): dolor = historia clínica en papel, agenda y abonos desordenados.
- **Financieras y prestamistas**: dolor = cartera y mora en Excel, cobradores sin ruta, sin recibos.
- **Inmobiliarias**: dolor = inmuebles, propietarios y prospectos regados en chats.
- **Distribución / mayoristas / televentas / e-commerce**: dolor = multi-sede, cartera B2B, vender también por internet.

### 7.3 Preguntas de descubrimiento (para calificar y armar el pitch)

1. ¿A qué se dedica tu negocio y cuántas sedes tienes?
2. ¿Hoy cómo registras las ventas: cuaderno, Excel, otro programa?
3. ¿Vendes fiado / a crédito? ¿Cómo controlas lo que te deben?
4. ¿Agendas citas o trabajas por turnos?
5. ¿Manejas caja por turno / varios cajeros?
6. ¿Te gustaría vender también por internet?
7. ¿Llevas contabilidad / facturas con IVA?
8. ¿Cuánto pagas hoy en herramientas sueltas (POS, agenda, contador, tienda)?

Las respuestas mapean 1:1 a los ajustes del asistente «arma tu CRM» (§2.3): fiado→`cartera`, citas→`services`+`appointments`, caja→`cash`, tienda→`websiteWanted`, etc. Úsalas para mostrar en vivo cómo el CRM se arma a su medida.

### 7.4 Lo que nos diferencia de la competencia (Siigo, Treinta, Alegra, Loyverse…)

| Diferenciador | Por qué gana |
|---|---|
| **Se adapta a CUALQUIER negocio** | Mismo sistema que cambia vocabulario y funciones por rubro (barbería ≠ restaurante ≠ droguería). Los genéricos obligan a amoldarse. |
| **Tienda online conectada al inventario** | Vendes por internet con tu marca y stock en tiempo real + cobros Wompi al banco de tu empresa. O catálogo web sin montar tienda. |
| **Aviso de consignaciones en tiempo real** | Cuando te transfieren/consignan, Pegazo te avisa al instante (voz + notificación) sin revisar el banco. **Nadie más lo tiene.** |
| **Fidelización incluida** | Sellos, premios y lista de clientes por reactivar para escribir por WhatsApp en un clic. Sin apps extra. |
| **Todo en uno, una sola cuenta** | POS + inventario + CRM + cartera + citas + contabilidad + tienda. Deja de pagar varias herramientas. |
| **Financieras de verdad** | Préstamos con tasa en cascada, mora automática, ruta del cobrador y recibo por WhatsApp. |
| **En camino: factura y nómina electrónica DIAN** | Directo ante la DIAN, sin costo por documento, certificado incluido. (Marcar siempre como "muy pronto".) |

### 7.5 Manejo de objeciones

- **"Es caro / ¿cuánto vale?"** → Un solo plan (Órbita) con TODO y sin límites de usuarios, sedes ni productos; sin permanencia, cancelas cuando quieras. Suma lo que hoy pagas en programas sueltos: sale más a cuenta. (El valor se da por WhatsApp.)
- **"No sé de tecnología / es complicado"** → No instalas nada, funciona en el navegador y como app en el celular. El asistente arma tu CRM solo; además te ayudamos a montarlo e importas productos/clientes desde Excel.
- **"Ya uso otro sistema"** → ¿Se adapta a tu rubro o te toca amoldarte? ¿Tiene tienda online con tu stock y aviso de consignaciones? Migración asistida.
- **"¿Y si se daña el computador?"** → Tus datos viven en la nube, cifrados y respaldados; no dependes de una máquina.
- **"¿Sirve para mi negocio?"** → Sí: lista de verticales en §2. Mostrar la vertical del prospecto en vivo.
- **"¿Factura electrónica DIAN?"** → Muy pronto, directo ante la DIAN y sin costo por documento. Mientras tanto facturas y gestionas todo con normalidad.

### 7.6 Dos caminos para cerrar (registro)

El cierre es **crear la cuenta en el momento**, por donde el cliente prefiera (misma experiencia, §2.3):

1. **Por la página** — `pegazo.co/register`: el asistente le arma el CRM y la cuenta queda lista al instante.
2. **Por el chat de WhatsApp** — el bot hace las mismas preguntas, arma el CRM y **le entrega link + credenciales** por el mismo chat.

En ambos casos el cliente entra y ve su CRM completo, armado a su medida; **lo activa con el primer pago** (banner no bloqueante + soporte interno para los datos de pago). En lo que ve el cliente **no se menciona "prueba gratis"**: la cortesía de días es una herramienta interna de la plataforma.

### 7.7 Guion para los video clips (estructura por módulo)

Cada video de un módulo debería seguir: **(1) el dolor** que resuelve (10 s) → **(2) dónde está** en el menú → **(3) cómo se usa paso a paso** (la demo) → **(4) el resultado** (qué gana el dueño: tiempo, control, plata) → **(5) CTA**: "crea tu cuenta en pegazo.co o escríbenos por WhatsApp". El detalle paso a paso de cada módulo está en §8.

Tono: cercano, colombiano, directo, sin tecnicismos. Habla de "tu negocio", "lo que te deben", "tu plata", no de "entidades" ni "registros".

---

## 8. Guía de uso módulo por módulo (para video tutoriales)

> Detalle operativo de cada módulo —qué es, cómo se usa paso a paso, qué genera, requisitos y gotchas— para grabar los video clips. Sigue la estructura de guion de §7.7. Fiel a la UI real (etiquetas y campos tal como aparecen).
>
> **Convenciones transversales** (aplican a casi todo): el **nombre de cada módulo y botón cambia según la vertical** (`config/terminology.js` + `verticalProfiles.js`): en comida "Inventario"→**Menú/Carta**, "Producto"→**Plato**; ropa→Prenda; droguería→Medicamento; barbería "Quien atiende"→Barbero, salud→Doctor/Paciente. Los permisos se controlan con `RoleGuard` (p. ej. `ALL_EXCEPT_BARBER` = todos menos BARBERO) y `can('<modulo>','create')` oculta el botón "Agregar". El **selector global de sede** filtra casi todas las listas por el local activo. Los datos "en vivo" se refrescan solos (al volver a la pestaña y cada ~20 s) salvo donde se indique un sondeo propio.

### 8.1 Ventas y caja

#### Realizar Factura / POS (`sales`)
**Qué es.** Punto de venta para crear una factura: buscar productos/servicios, armar el carrito y cobrar. La misma pantalla edita una venta y cobra una cita de la agenda.
**Paso a paso.** Se abre en **Realizar Factura** (título **Cobrar cita** si se llega desde la agenda, `?appointment=<id>`: precarga servicio/cliente/atendedor y al cobrar la cita queda COMPLETADA). **Izquierda:** buscador con autofoco "Buscar productos o servicios (nombre o código)"; desde 2 caracteres muestra tarjetas; tocar agrega, **Enter** agrega el primer resultado (sirve con lector de código de barras). Sin stock = deshabilitado; servicios/elaborados ilimitados. **Derecha:** selector **Factura normal / electrónica** (si está lista); **Cliente** (buscar o **Crear**; obligatorio con datos DIAN en electrónica); **ítems** con **−/+** (paso 1 o 0,5 "por peso"), precio y **Descuento** con toggle **$ / %**; **Totales** (Subtotal, Descuentos, Base gravable, IVA, Total); **Atendido por** (en servicios, grupo Barbero/Otro + persona, obligatorio); **Fecha y observaciones** (colapsable); **Tipo de venta** Contado/Plan separe (productos); **Método de pago** (Efectivo con "Efectivo recibido" y vuelto; **Crédito/Fiado** con Plan de crédito N° cuotas/frecuencia/cuota inicial/recargo y vista previa del cronograma, o fiado simple con una fecha de vencimiento; **Plan separe** con abono inicial). Botón de cobro con texto variable: `Cobrar $X · N ít.` / `Crear plan separe` / `Guardar cambios` / `Facturar electrónicamente`.
**Genera.** La venta (SALE-####), redirección y, en electrónica, emisión DIAN (CUFE+QR) + térmico fiscal.
**Requisitos.** Inventario/servicios por sede. Si `requireCashOpen`, bloquea hasta abrir caja. Electrónica exige empresa vinculada + certificado + resolución + PRODUCCION + cliente con documento/nombre/correo.
**Gotchas.** Fidelización automática (descuento de recompensa solo a servicios, sin tocarlo el cajero). IVA calculado igual que el backend para cuadrar al centavo. No supera el stock. Plan separe no descuenta stock al crearse y no admite crédito. Si falla la emisión electrónica, la venta ya quedó guardada y se reintenta desde Ventas realizadas.

#### Ventas realizadas (`delivered_sales`)
**Qué es.** Listado de todas las ventas facturadas, con detalle, impresión, envío de factura y reportes.
**Paso a paso.** Tabla con filtros por columna (código, cliente, total, método, local, vendedor, estado, fecha; "Tipo" si hay electrónica), búsqueda y paginación. Menú **⋯ Opciones:** Venta por Día / Semana / Generales / Ventas y Servicios, Reactivar clientes, Exportar CSV (solo SUPER_ADMIN/ADMIN). Acciones por fila: Ver detalle, Imprimir tiquete, Enviar factura por correo, Enviar por WhatsApp (si hay teléfono y no es consumidor final), Editar, Eliminar; con electrónica: emitir/imprimir DIAN y Corregir (anular+reemitir).
**Gotchas.** Deep-link `?open=<id>` (⌘K) abre el detalle; `?date=` prefiltra. Si rechaza un borrado (venta con registros asociados) avisa el motivo.

#### Caja (`cash`)
**Qué es.** Abrir, controlar y cerrar (arqueo) la caja de efectivo por sede.
**Paso a paso.** **Sin caja:** **Abrir caja** con "Base inicial". **Con caja:** tarjetas (Base, Ingresos, Gastos, Esperado) + Corregir base / Eliminar-reiniciar. **Cerrar (arqueo):** muestra Esperado, "Efectivo contado", Diferencia en vivo, **Cerrar caja**. **Cierres recientes** (hasta 8) con **Reabrir**.
**Genera.** Esperado = base + ventas en efectivo − gastos en efectivo. Guarda sobrante/faltante.
**Requisitos.** `ALL_EXCEPT_BARBER`; reabrir/eliminar solo SUPER_ADMIN/ADMIN.
**Gotchas.** Ventas/gastos en efectivo entran solos. Una sola caja abierta por sede. Reiniciar no borra ventas (se vuelven a sumar).

#### Devoluciones (`returns`)
**Qué es.** Devolver productos de una venta; el stock vuelve al inventario.
**Paso a paso.** **Nueva devolución** → Paso 1 buscar la venta (mín. 3 caracteres); Paso 2 tabla con Vendido / Ya devuelto / **Devolver** (tope "máx N") / Reembolso por línea; Motivo; total de Reembolso; **Registrar devolución**. Listado con **Ver**.
**Gotchas.** No más de lo pendiente; ítems de servicio no reingresan stock. `ALL_EXCEPT_BARBER`.

#### Cotizaciones (`quotes`)
**Qué es.** Presupuestos que se convierten en venta con un clic.
**Paso a paso.** **Nueva cotización** → Cliente (opcional), Válida hasta (opcional), buscador de producto/servicio (servicios con 🛠), editar Cantidad/Precio, Notas, Total, **Crear**. Detalle: Imprimir, Eliminar, Rechazar, Aceptar y **Convertir en venta** (crea la venta con método EFECTIVO).
**Gotchas.** Precio editable (no fuerza el de catálogo). Una CONVERTIDA solo permite imprimir. `ALL_EXCEPT_BARBER`.

#### Plan separe / apartados (`layaway`)
**Qué es.** Apartados que no descuentan stock hasta entregarse; el cliente abona y al saldar se entrega.
**Paso a paso.** Se **crean en Realizar factura** (tipo Plan separe). Aquí: resumen Activos / Por cobrar, filtros, tarjetas ("Listo para entregar" si saldo ≤ 0). Modal: Total/Abonado/Saldo, Imprimir, Editar, **Registrar abono** (Monto con atajos "Saldar todo", método, vista previa) → **Registrar abono** / **Abonar y entregar**; Historial; **Anular** (dueño/admin) y **Entregar ahora** (descuenta stock).
**Requisitos.** SUPER_ADMIN, ADMIN, RECEPCIONISTA, CAJA, ASESOR; solo negocios con productos.
**Gotchas.** Al crear no descuenta stock (solo al entregar). Anular no descuenta.

#### Medios de pago en caja (`payment-methods`)
**Qué es.** Catálogo de los medios de pago del POS (NO los de la tienda online).
**Paso a paso.** **Nuevo método** → Nombre (MAYÚSCULAS) y **¿Cómo se comporta?** (Efectivo/Transferencia/Bancolombia/Datáfono/Financiera/Addi/Crédito). Financiera o Addi muestran **Plazo de desembolso (días)**. Tabla con "Ventas" (usos), Editar/Eliminar.
**Requisitos.** Solo SUPER_ADMIN y ADMIN.
**Gotchas.** El comportamiento define la lógica (Efectivo entra a caja, Crédito marca fiado, Financiera/Addi quedan por desembolsar). Al eliminar, las ventas que lo usaron se conservan.

### 8.2 Catálogo e inventario

#### Inventario (`inventory`)
**Qué es.** Catálogo central de productos con existencias, precios (físico y online), variantes, imágenes/videos, vencimiento/lote y publicación en tienda. Fuente del POS, catálogo web y tienda online.
**Paso a paso.** "Listado de {Productos}" con filtros por columna; **Agregar**; menú **⋯ Opciones** (Exportar/Importar Excel, "Ver solo los que faltan fotos"). **Crear:** precheck de dependencias (sedes/categorías/marcas/proveedores según vertical); campos Nombre, Código de barras, Descripción (richtext, con **"Generar descripción con IA"** si la plataforma la activó), variantes/Cantidad, Local, Proveedor, Precios compra/venta física, "Habilitar en tienda online", "Seguir vendiendo sin stock (bajo pedido)" (solo con stock 0), Precio online, Precio anterior, Categoría, Marca, Alerta de stock bajo, Unidad, Vencimiento+Lote, Estado. **Imágenes:** ordenar arrastrando (primera = Principal), videos, **"Tomar/editar foto tipo tienda"** (Estudio de foto con recorte 1200px y quitar fondo con IA). **Editar:** solo SUPER_ADMIN/ADMIN bajan stock directo; otros disparan "Solicitar disminución de stock".
**Importar/Exportar (clave para tutorial).** Exportar = una fila por variante + columna "Eliminar". Importar = wizard **subir → mapear → revisar → importando → resumen**; plantilla ideal (.xlsx con desplegables); hasta 3.000 filas; **ID/SKU = ACTUALIZAR** (no duplica); para sacar un producto, escribir "SÍ" en "Eliminar" (conserva historial).
**Gotchas.** variantType por vertical ('color' / 'weight' / 'simple'). Campos de tienda solo si `websiteEnabled && domain`.

#### Solicitudes de disminución de stock
Bandeja donde dueño/admin aprueban/rechazan las bajas que piden los empleados (pestañas Pendiente/Aprobada/Rechazada). **Aprobar** aplica la baja; **Rechazar** (con nota) no toca el stock. Solo SUPER_ADMIN/ADMIN.

#### Categorías (`categories`)
Clasificación de productos; alimenta catálogo web/tienda; checkbox **"Los productos de esta categoría dan comisión al empleado"** (solo insumos). Crear: Nombre, Descripción (richtext), Estado, Local. `ALL_EXCEPT_BARBER`. Borrado rechazable si tiene productos/ventas.

#### Marcas (`brands`)
Marcas/fabricantes. Crear: Nombre, Descripción (textarea), Estado, Local. `ALL_EXCEPT_BARBER`. Solo aplica donde `fields.brand=true` (fruver/carnicería/servicios/restaurante ocultan el campo).

#### Unidades de medida (`units-of-measure`)
Unidades de venta (unidad, kg, litro…). "Nueva unidad": Nombre (MAYÚSCULAS) y **¿Cómo se vende?** UNIDAD (enteros) o PESO (decimales). Solo SUPER_ADMIN/ADMIN.

#### Insumos / recetas (`supplies`)
Insumos que se consumen al preparar (inventario aparte del Menú, no se venden). "Nuevo insumo": Nombre, Unidad (UNIDAD/KG/GRAMO/LITRO/ML), Existencia inicial, Alerta de bajo, Costo, Proveedor, Sede. **"Ajustar existencia"** (ENTRADA/SALIDA/AJUSTE). **Recetas:** desde "Editar producto" de comida sin stock, define cuántos insumos consume 1 unidad del plato y **se descuentan solos al venderlo**. Gestión solo admin.

#### Proveedores (`providers`)
Directorio de proveedores (Compras, productos, insumos, soportes tributarios). Campos: Empresa, Tipo doc, NIT, Contacto, Celular, Correo, Ciudad, Tipo de Producto, Estado.

#### Compras (`purchases`)
Órdenes de compra; al **"Recibir"** suma stock. "Nueva compra": Proveedor, Retención fuente/ICA, buscador de productos, líneas (producto + color/talla, cantidad con decimales si es por peso, costo, subtotal), Base + IVA + Total. Detalle PENDIENTE: "Cancelar compra" y **"Recibir (sumar stock)"**. `ALL_EXCEPT_BARBER`. El stock solo sube al Recibir.

#### Catálogo web público (`catalog-web`)
Página pública **solo de visualización** (sin pedidos). Enlace (slug + QR), 5 temas, portada/marca (imagen de fondo, tagline, acento, WhatsApp), vista previa, Guardar. Solo SUPER_ADMIN/ADMIN. Si la plataforma lo puso `enabled=false`, el enlace no es visible. Distinto de la tienda online transaccional.

#### Servicios (`services`)
Catálogo de servicios/tratamientos con **precio por sede** y duración; se usan en citas y ventas. Crear: Nombre, Descripción, Duración (min, >0), Estado, y **lista de locales con precio** (cada uno >0). `ALL_EXCEPT_BARBER`.

### 8.3 Clientes, fidelización y crédito

#### Clientes (`customers`)
**Qué es.** Listado maestro de clientes; base de ventas, cartera, membresías, fidelización y DIAN.
**Paso a paso.** **"Agregar cliente"** → formulario: Tipo de Documento (CC/NIT/CE/…), Documento, **Nombre (obligatorio)**, **Correo (obligatorio)**, **Teléfono (obligatorio)**, Departamento/Ciudad/Dirección, Cumpleaños, **Segmento**, checkbox **"Recibe factura electrónica (DIAN)"** (que exige tipo de persona + responsabilidad de IVA + código DANE), Notas, Estado, Local. Tabla con filtros; clic abre detalle; `?open=<id>` desde ⌘K.
**Requisitos.** `ALL_EXCEPT_BARBER`. Correo habilita recordatorios de cartera. Borrado rechazable si tiene ventas.

#### Segmentos de clientes (`customer-segments`)
Etiquetas (MAYORISTA, VIP…). "Nuevo segmento" (solo Nombre, MAYÚSCULAS). Tabla con Origen (Base/Personalizado) y usos. Solo SUPER_ADMIN/ADMIN. Borrar no borra clientes, solo quita la etiqueta.

#### Fidelización (`loyalty`)
**Qué es.** Programa de descuentos por visitas (tarjeta de sellos automática), calculado desde el historial de ventas.
**Paso a paso.** Vista de seguimiento (no se registran visitas a mano). **"Configurar"** va a Configuración; **"Sincronizar con ventas"** (dueño/admin) recalcula sellos. Pestañas **Acumulando** / **Clientes antiguos**. Cada cliente con barra de progreso + enlace de WhatsApp pre-armado. Defaults: escalón1 visita #4→50%, escalón2 #8→100%, racha máx. 25 días.
**Requisitos.** `ALL_EXCEPT_BARBER`; requiere `loyaltyEnabled`.

#### Membresías (`memberships`)
Mensualidades recurrentes (gimnasio, cancha, guarda-cascos). "Nueva membresía": Nombre (MAYÚSCULAS), Monto mensual, Día de cobro, Cliente (opcional), Nota. Botón **"Cobrar"** (Monto, Fecha, Método, Observación); badge "Al día" + **"Deshacer"**. Resumen del mes (Total mensual, Recaudado, Por cobrar, Activas). Roles SUPER_ADMIN/ADMIN/RECEPCIONISTA. Estado "pagado este mes" se reinicia cada mes.

#### Créditos / fiado — Cartera (`cartera`)
**Qué es.** Ventas a crédito (fiado) con saldo pendiente; cobros, abonos y mora. NO se crean aquí: nacen en Ventas al elegir "Crédito / Fiado".
**Paso a paso.** Pestañas **Por cobrar / Todos los créditos / Historial de abonos**. Clic → detalle de la venta + **"Abonar"** (AbonoModal: Total/Abonado/Saldo, cuotas con estado y mora, Monto con atajos "1 cuota"/"Saldar todo", método, nota). **"Recordar ahora"** envía recordatorio **por correo** (atenuado si no hay correo). Eliminar solo SUPER_ADMIN.
**Datos.** Tarjetas Total por cobrar, Cuentas abiertas, En mora; semáforo de mora (>30 rojo, >8 ámbar).
**Requisitos.** `ALL_EXCEPT_BARBER`. Depende de Ventas.

#### Préstamos / financiera (`prestamos`)
**Qué es.** Cartera de créditos de una financiera: colocación, cobro, mora, abonos, amortización.
**Paso a paso.** **"Nuevo préstamo"** → Cliente, Producto de crédito (trae tasa), Capital, N° cuotas, Frecuencia, **Tasa % mensual** (cascada cliente→producto→empresa), Sistema (SIMPLE/FRANCÉS/ALEMÁN), Primera cuota, Cobrador, Notas. **Vista previa en vivo** (valor por cuota, intereses, total, % E.A., cupo, tabla de amortización); el backend simula cupo/usura/bloqueos (un dueño puede "Autorizar de todas formas"). **Desembolsar ahora** (efectivo sale de caja) o **Crear solicitud**. Estados: SOLICITADO→APROBADO→DESEMBOLSADO→PAGADO. Detalle: términos, Registrar abono, Abono a capital, Liquidar hoy, Refinanciar (dueño), Recordar por correo, plan de pagos y "Compartir". **Simulador** en `/dashboard/prestamos/simulador`.
**Datos.** KPIs: Cartera activa, En mora (monto + índice %), Recaudo hoy/mes, Colocado del mes, Vencen en 7 días.
**Requisitos.** `LoanGuard`: rol permitido (incluye COBRADOR, que solo ve su cartera) **Y** módulo `prestamos` habilitado (tipo Financiera). Aprobación obligatoria si `requireApproval`.

#### Financiación — desembolsos de financieras externas (`financing`)
**Qué es.** Giros de entidades externas (ADDI, Sistecrédito…) por ventas pagadas con esa financiera; giran días después menos su comisión. (No confundir con Préstamos propios.)
**Paso a paso.** Pestañas **Por desembolsar / Historial**. **"Registrar giro"** → Comisión retenida, Entró por (banco), Fecha, Referencia; muestra **Neto que entra** = total − comisión.
**Requisitos.** SUPER_ADMIN/ADMIN/COORDINADOR/CAJA. Nacen de ventas pagadas con financiera. Mientras no se registre el giro, la venta sigue pendiente y no entra a ingresos.

### 8.4 Finanzas operativas

#### Gastos (`expenses`)
**Qué es.** Salidas de dinero con tipo, método, proveedor y sede; alimenta reportes e impuestos.
**Paso a paso.** Pestañas **Movimientos / Gastos fijos**. **"Salida de efectivo"** (atajo, descuenta de caja). **"Agregar Gastos"** → Concepto, Tipo de Gasto, Valor, Retención en la fuente/ICA (opcional), Método, Pagado a, Proveedor, Local, Fecha, Estado, Observaciones.
**Gotchas.** Retenciones quedan por pagar a la DIAN. Gasto en efectivo afecta la caja. Permisos con `can('expenses','create')`.

#### Categorías de gasto (`expense-categories`)
Tipos de gasto (PUBLICIDAD, DOMICILIOS…). "Nuevo tipo" (Nombre, MAYÚSCULAS). Solo SUPER_ADMIN/ADMIN. Borrar no borra gastos ya registrados.

#### Categorías de cargo a empleados (`charge-categories`)
Conceptos para cobrar a empleados (MEMBRESÍA, PRÉSTAMO, UNIFORME…). Mismo patrón CRUD. Solo SUPER_ADMIN/ADMIN. Alimenta el selector "Tipo" de Cargos a empleados.

#### Cuentas por pagar (`payables`)
**Qué es.** Lo que el negocio debe pagar (arriendo, servicios, nómina…); al pagarlo **genera el gasto automáticamente**.
**Paso a paso.** "Nueva cuenta": Concepto, Proveedor, Categoría (enum), Valor, Vence el, Sede, Notas. Pestañas Por pagar / Pagadas / Todas. **"Pagar"** (Fecha + Método) → "Se generó el gasto". **"Reabrir"** borra el gasto. Antigüedad de saldos + estado por proveedor.
**Requisitos.** SUPER_ADMIN/ADMIN/RECEPCIONISTA.

#### Cargos a empleados (`employee-charges`)
Valores que un empleado debe responder (error de membresía, préstamo, producto…). "Nuevo cargo" (dueño): Tipo, Concepto, Valor, Nota. Saldar: **"Efectivo"** o **"Comisión"** (con fecha del pago). Tarjetas: Saldo pendiente, Pagado en efectivo, Descontado de comisión. Gestión SUPER_ADMIN/ADMIN; BARBERO/PROFESIONAL solo ven lo suyo. "Descontar de comisión" afecta su liquidación.

#### Consignaciones / banco (`bank`)
**Qué es.** Avisa en tiempo real (voz + notificación) cuando entra una transferencia/consignación, con valor y nombre de quien consignó. Un "ayudante" (Google Apps Script) corre en el correo del banco, lee los avisos y los reenvía a un enlace (webhook) de Pegazo `/bank/sms/<token>`.

**Semáforo de salud (lo primero que ves).** En vez de un simple "Activo", el panel muestra el estado **real** del canal: **Recibiendo bien** (verde, con la fecha de la última consignación) · **Activo pero sin recibir hace X días** (ámbar) · **Tu ayudante usa el enlace viejo** (rojo: llegan avisos con la llave anterior y no entran) · **Aún no ha entrado ninguna** (azul) · **Desactivado** (gris). Cuando algo no va bien, sale un aviso con el botón para arreglarlo. Se refresca cada 15 s.

**Alertas proactivas.** Si el canal se rompe (enlace viejo) o lleva ≥3 días sin recibir estando activo, Pegazo avisa solo —una vez por empresa, sin repetir en 7 días— por **campana** (dueño/admin) y por **correo** al negocio. Así nadie se queda semanas sin darse cuenta de que dejaron de llegar.

**Asistente guiado (no deja avanzar sin confirmar).** Dos caminos claros, sin atajos que dejen la cosa a medias:

- **Conectar por primera vez** — monta el ayudante paso a paso, con el enlace ya listo.
- **Cambié de llave o de cuenta** — genera un enlace nuevo, apaga el ayudante anterior y reconfigura desde cero.

Cada paso está **bloqueado** hasta confirmarlo (casilla "Ya lo hice"); el **correo se valida** antes de mostrar el código; y el **último paso verifica de verdad**: pide una transferencia pequeña de prueba y espera hasta detectarla con el token actual → **"¡Conexión verificada!"** con el monto. Si se cierra antes, queda **"pendiente de verificar"**.

**Paso a paso (configura solo dueño/admin).** Activar/Desactivar; **enlace (webhook)** con Copiar; **correo donde recibes las confirmaciones del banco**; **identificador de la empresa en el banco** (si varias empresas comparten correo); **compartir buzón**; **voz del aviso** (voces en español del equipo); **"Probar voz y aviso"**; y los dos botones del asistente. Historial "Últimas consignaciones" (refresco 15 s).

**Gotchas.** Borrar del historial no afecta la cuenta real. Cambiar la llave rompe los avisos hasta reconfigurar el ayudante: por eso el asistente obliga a dejarlo montado y verificado antes de terminar. La consignación de prueba del botón "Probar voz" NO cuenta para la verificación real (se crea en el servidor, no prueba el ayudante). Configuración solo SUPER_ADMIN/ADMIN.

#### Impuestos / IVA (`impuestos`)
Reporte de IVA generado (ventas) vs. descontable (compras). Rango Desde/Hasta → **Consultar**; Exportar CSV. Muestra "IVA a pagar" / "Saldo a favor" + bloques de base gravable, IVA y total por operación. Solo SUPER_ADMIN/ADMIN. Solo cuenta si la empresa es **responsable de IVA**.

### 8.5 Atención (servicios, comida, custodia)

#### Citas (`appointments`)
**Qué es.** Agenda de citas del negocio de servicios; calendario o lista, con estados y cobro. Título "Mis citas" para BARBERO/PROFESIONAL.
**Paso a paso.** Conmutador **Calendario / Lista**; **"Agregar cita"** (oculto para barbero/profesional). Calendario: navegación + "Hoy", días con hasta 3 citas y 🌙 en descansos; clic en un día → modal con cambio de **estado**, **Cobrar** (`/sales?appointment=<id>`), Editar, Eliminar, "Agendar en este día". **Crear:** formulario en orden Local → Servicio → Barbero/Profesional → Fecha → **Hora** (disponibilidad) → Cliente → Notas → Estado. Nace **CONFIRMADA**. Estados: PENDIENTE/CONFIRMADA/EN_PROCESO/COMPLETADA/CANCELADA/NO_ASISTIO.
**Avisar al cliente.** Cada cita tiene un botón **Avisar** que abre WhatsApp con el recordatorio/confirmación ya escrito (funciona hoy sin configurar nada). Qué avisos quiere el negocio (recordatorios/confirmaciones, por WhatsApp o correo) se configura **por sede** en Configuración → Citas y fidelización. *En camino:* el envío automático (recordatorio 24 h antes, confirmación 1 h antes) desde el número central de Pegazo, cuando estén aprobadas las plantillas de Meta.
**Horario por sede + días especiales.** El horario de atención se maneja **por local** (cada sede el suyo; una sede sin horario propio hereda el general, y puede volver a heredarlo con "Usar horario general"). Además hay **días especiales**: cambiar el horario de una fecha puntual (festivos, jornadas especiales) o cerrarla, sin afectar los demás días. Tanto la agenda interna como la **página pública de citas** respetan ese horario (un día cerrado no ofrece turnos; un horario reducido recorta los turnos a esa franja). Se edita en Configuración → Citas y fidelización.
**Gotchas.** El barbero no crea citas, solo ve las suyas. Cambiar a CONFIRMADA avisa al cliente por correo. Reservas online públicas en `pegazo.co/booking/<slug>`.

#### Historia clínica (`clinical`)
Integrada en el **perfil del cliente/paciente** (`/dashboard/customers/[id]`), no en Citas. Incluye **Ficha médica** (Alergias, Medicamentos, Antecedentes, Tipo de sangre, Observaciones), **Odontograma** FDI (si `dental=true`, estado por diente: Sano/Caries/Obturado/Corona/Ausente), **Evoluciones** (timeline con Motivo/Diagnóstico/Tratamiento/Notas, autor, adjuntos y cita vinculada) y **Consentimientos** firmados. Desde la cita se "Cobra" en ventas.

#### Mesas (`mesas`)
**Qué es.** Mesas de restaurante: libre/ocupada, comandas, envío a cocina y cobro total.
**Paso a paso.** **"Nueva mesa"** (admin). Vista **Cuadrícula / Plano** (en Plano, "Organizar" arrastra mesas). Cada ficha: estado Libre/Ocupada, total, nº pedidos. Panel de mesa: comandas con estado (Pendiente/Preparando/Listo/Entregado), **Imprimir**, **Entregado**, Cancelar; **Nuevo pedido** (ProductSelector). **"Enviar a cocina"** crea comanda nueva; **"Cobrar mesa $X"** junta todas las comandas en una venta y libera la mesa.
**Requisitos.** Mesero toma pedido pero no cobra; cobrar = SUPER_ADMIN/ADMIN/RECEPCIONISTA/CAJA/ASESOR; crear/eliminar mesas solo admin.

#### Cocina / KDS (`kitchen`)
Pantalla kanban 3 columnas **Pendiente → Preparando → Listo**. Cada tarjeta: mesa/mesero/nº comanda, ítems con notas, tiempo de espera; botón que avanza el estado. **Disponibilidad de la carta** (toggle por plato). Prioriza por espera (≥15 min rojo, 8–15 ámbar). COCINERO marca Preparando/Listo, no "Entregar". Sondeo propio: datos cada 12 s, reloj cada 20 s.

#### Guarda cascos (`storage`)
**Qué es.** Custodia de cascos (parqueaderos de moto): ingreso, lavado y al entregar calcula tiempo y arma la factura.
**Paso a paso.** **Recibir (check-in):** "Con datos" (Nombre + Celular/Correo) o "Solo placa"; Quién recibe, Modalidad (hora/día/semana/mensualidad), # de cascos, # de lockers, lavado, Nota → comprobante imprimible. **Lista en custodia:** tiempo en vivo, "A cobrar" calculado; Comprobante, Marcar lavado listo, Anular, **Cobrar y entregar** (desglose Guardado + Lavado + Productos, método, genera venta/factura). **Tarifas** (dueño): valores + minutos de gracia.
**Gotchas.** Guardado por **locker**, lavado por **casco**. Dentro de la gracia no cobra. Roles SUPER_ADMIN/ADMIN/RECEPCIONISTA/ASESOR/CAJA.

#### Parqueadero (`parking`)
**Qué es.** Ingreso/salida de vehículos; cobro por tiempo según tarifa del tipo de vehículo. Pestañas **Operación / Tarifas**.
**Paso a paso.** **Registrar ingreso:** Placa, Tipo de vehículo ($/h), Mensualidad, Nombre, Nota → ticket. **Vehículos dentro:** tiempo en vivo + cobro estimado; Anular / **Salida**. **Salida y cobro:** total (o $0 mensualidad), medio de pago, efectivo con cambio, **"Cobrar y facturar"**. **Tarifas:** tipos con $/hora, Tope día, Mensualidad, Cupos; minutos de gracia + "Cobrar hora completa".
**Requisitos.** SUPER_ADMIN/ADMIN/RECEPCIONISTA/ASESOR/CAJA.

#### Días de descanso (`rest-days`)
Días libres por profesional (no se agenda ni en panel ni en la web pública). Por profesional: **Descanso semanal** (días de la semana) y **Días libres puntuales** (calendario + Fecha/Motivo). Solo SUPER_ADMIN/ADMIN. Pintan 🌙 en Citas y bloquean la disponibilidad pública.

### 8.6 Tienda online

#### Tienda online / configuración web (`website`)
**Qué es.** Diseño y contenido de la tienda online; los cambios se ven en el dominio al recargar.
**Paso a paso (pestañas).** **Editar textos en la tienda** (editor en el dominio); **Diseño** (Temas + Paletas + colores principal/secundario/acento/botones + Tipografía); **Identidad** (nombre, **sede que se publica**, favicon); **Portada** (hero + **Banners** del carrusel 1920×600); **Contacto** (WhatsApp, horario, redes, verificación de Google, **modo de cobro** Pago en línea / Pedido por WhatsApp, activar blog, pie legal); **Pagos** (métodos + **Wompi**); **Envíos** (transportadoras y tarifas); **Pedidos** (stock online); pestañas comercializables si la plataforma las habilitó (**Reseñas**, **FAQ**, **SEO de categorías**). **Guardar cambios**.
**Requisitos.** SUPER_ADMIN / SUPER_PLATFORM_ADMIN; ecommerce habilitado + dominio. Elegir un tema adopta sus colores.

#### Pedidos de la tienda (`orders`)
**Qué es.** Pedidos recibidos desde la tienda online; confirmación + envío.
**Paso a paso.** Filtros (# pedido, cliente, estado de envío). Fila con WhatsApp (mensaje pre-armado), Pago/Confirmación/Envío (badges). Detalle en **2 pasos:** Paso 1 confirmar con el cliente (WhatsApp + "Marcar confirmado"; bloquea el Paso 2); Paso 2 envío (estado, transportadora, nº de guía, notas; "No entregado" pide motivo + reprogramar) + "Notificar por WhatsApp" + "Guardar cambios" (avisa por correo). Abajo: "Cancelar y devolver stock" y "Eliminar" (restaura stock).
**Requisitos.** `ALL_EXCEPT_BARBER`; tienda activa.

#### Blog (`blog`)
Artículos del blog de la tienda. Lista con estado Publicado/Borrador. Editor: Título, Resumen, Contenido (RichText); lateral Portada (≤5MB), Slug, SEO (Meta título ≤70, Meta descripción ≤320); "Guardar borrador" / "Publicar". Solo SUPER_ADMIN/ADMIN. **Para verse en la tienda hay que activar el blog en Tienda online → opciones** (`blogEnabled`).

### 8.7 Inmobiliaria (solo vertical INMOBILIARIA)

#### Inmuebles (`properties`)
Catálogo en venta/arriendo, en grilla. Filtros (título/código/dirección, tipo, operación, estado). **Nuevo/Editar:** Título, Código, Tipo (Apartamento/Casa/Local/…), Operación (Venta/Arriendo/Ambas), Estado (Disponible/Reservado/Arrendado/Vendido/Inactivo), precios (venta/canon/administración), características (área, alcobas, baños, parqueaderos, estrato, piso, año), ubicación, **Propietario** y **Asesor**, Amenidades, Descripción, Fotos, Destacar. Escritura SUPER_ADMIN/ADMIN/RECEPCIONISTA/ASESOR; eliminar solo admin. Sin precio = "Precio a convenir".

#### Propietarios (`property-owners`)
Dueños que entregan inmuebles. Campos: Nombre, Documento, Teléfono, Correo, Dirección, Notas; contador de inmuebles. Al eliminar, sus inmuebles quedan sin propietario asignado.

#### Prospectos / embudo (`leads`)
CRM inmobiliario en **kanban**: Nuevo → Contactado → Visita → Oferta → Cierre → Perdido. Tarjetas con interés, presupuesto, qué busca, inmueble de interés, asesor; select para mover de etapa. **Nuevo/Editar:** Nombre, Teléfono/Correo, Etapa, Interés (Compra/Arriendo), presupuesto mín/máx, tipo buscado, habitaciones, ciudad/zona, origen, asesor, inmueble de interés, Notas.

### 8.8 Administración y sistema

#### Usuarios y roles (`users`)
Alta/edición de empleados y su rol. Form: Foto, **Rol**, Nombre/Apellido, Correo, Celular, Dirección, Nacimiento, Documento, Ciudad, **Local**, Estado, **Cargo** (nómina), **Salario base**, **Comisión por servicios (%)** y **por productos (%)** (en FINANCIERA se reemplaza por "Comisión del cobrador sobre recaudo (%)"), Contraseña. Roles: SUPER_ADMIN (dueño), COORDINADOR, ADMIN, ASESOR, AUXILIAR, BODEGUERO, VENTAS, BARBERO, RECEPCIONISTA, CAJA, MESERO, COCINERO, PROFESIONAL, CONTADOR, ANALISTA, COBRADOR. `ALL_EXCEPT_BARBER`. BARBERO/PROFESIONAL ven solo lo suyo; COBRADOR solo su cartera.

#### Locales / sedes (`locals`)
Puntos de venta/sedes. Form: Nombre, Dirección, Departamento, Ciudad, Celular, **Logo**, **NIT**, **Correo** (vacíos = los de la empresa), **Ancho de impresora POS** (80/58 mm), Encargado, Estado. `ALL_EXCEPT_BARBER`. Alimentan el selector global de sede y el "sede que se publica" de la tienda.

#### Configuración (`settings`)
Configuración central en pestañas. Solo dueño (SUPER_ADMIN, ve todo) o ADMIN (solo Apariencia y Citas/fidelización). Secciones: **Mi empresa** (datos + NIT fiscal + **Terminología** por vertical), **Apariencia** (tema del panel + tipografía), **Ventas y caja** ("Exigir apertura de caja para vender" + recordatorios de crédito), **Préstamos y cobranza** (solo FINANCIERA), **Impuestos** ("Soy responsable de IVA", precios incluyen IVA, IVA por defecto 0/5/19, razón social), **Contabilidad** (activar sección + enlazar contador + base caja/causación + cierre de periodos), **Citas y fidelización** (horario de atención **por sede** con **días especiales**, **notificaciones de citas por sede** —recordatorios/confirmaciones por WhatsApp o correo— y fidelización), **Fidelización** (verticales con loyalty sin citas). La terminología cambia etiquetas en todo el CRM. El horario por sede y los días especiales alimentan directamente la disponibilidad de la agenda y de la página pública de citas.

#### Notificaciones (`notifications`)
Bandeja de avisos en tiempo real (reseñas, pedidos…). Pestañas **Todas / Sin leer (N)**; Actualizar, Marcar todas; cada aviso con antigüedad y, al abrir, modal con "Ir al detalle". Al marcar leído dispara `notifications-changed` (actualiza el contador del panel).

---

## 9. Cómo mantener este documento

Cuando se integre o cambie algo, actualizar la sección correspondiente aquí mismo, en la misma frase-por-característica. Pautas:

- Vertical nuevo → agregarlo en **§2** (familia + lo distintivo) y asegurar su página de solución en `solutions.js`.
- Módulo o endpoint nuevo → **§3** (CRM) o **§4** (tienda).
- Integración nueva → **§5**.
- Marca lo que esté **en camino** como tal; nunca describas como disponible algo que aún no funciona.

### Integraciones recientes (changelog breve)
- **Factura por correo con datos completos**: el PDF enviado replica exactamente la tirilla POS (logo + datos de empresa/local + QR + pie legal) y el correo muestra el logo del local.
- **Vertical Inmobiliaria**: catálogo de inmuebles + propietarios + embudo de prospectos (sin inventario/ventas/caja). *Contratos y recaudo: fase futura.*
- **Vertical Accesorios y coleccionables**: retail de mostrador (peluches, figuras, llaveros).
- **Celulares**: usan el vertical **Tecnología** (retail + cotizaciones + garantías).
- Páginas de solución y blog nuevos para Inmobiliaria y Accesorios.
- **Vertical Cuadros y arte** (`CUADROS`): venta por catálogo (lienzos, fotos, imágenes religiosas) con POS, proveedores, catálogo web y **blog** propio; tienda online/checkout por empresa.
- **Blog por tienda (por tenant)**: el dueño escribe y publica desde el CRM (`/dashboard/blog`) y aparece en su storefront en `/blog` con SEO, gateado por `WebsiteSetting.blogEnabled`. (Distinto del blog de marketing `pegazo.co/blog`.)
- **Estructura de dependencias de módulos**: grafo `MODULE_DEPENDENCIES` (`config/modules.js`) + poda en `useNavigation` → nunca se muestra un módulo cuyo padre está oculto (también en override manual). Validado por tests en front (`verticals.test.js`) y backend (`business-types.seed.spec.ts`).
- **Asistente «arma tu CRM» (alta self-service)**: el registro es ahora un stepper guiado determinista (familia → rubro → ajustes sí/no) que arma el set exacto de módulos del cliente y autoprovisiona la cuenta (credenciales + empresa). Motor puro `recommendSetup` (`config/onboarding.js`), persiste `enabledModules` + flags + `Company.onboarding` (JSON) vía `registerBusiness`, saneado con `sanitizeEnabledModules`. Lo que queda fuera del bot (tienda online, diseño, pasarela, notificaciones de transferencias) lo ajusta el equipo después. Doc: `config/ONBOARDING.md`.
- **`useNavigation` unificado (base efectiva)**: el modo «a medida» (`enabledModules`) ahora recibe por igual los extras automáticos (banco, catálogo web, tienda online, contabilidad, DIAN) que antes solo veía el modo por vertical. Antes un negocio a medida perdía esos módulos si no los marcaba a mano. Cubierto por `useNavigation.aMedida.test.js`.
- **Bienvenida post-alta (Fase 4)**: en el primer ingreso, `WelcomeWizard` muestra **"Tu CRM quedó armado con N funciones"** (las que eligió en el asistente), los primeros pasos y qué **termina de montar el equipo** (tienda online —según `Company.onboarding.wantsWebsite`—, diseño, pasarela, notificaciones de transferencias). `/auth/me` ahora proyecta `enabledModules`, `onboarding` y `loyaltyEnabled` en `company`. Cubierto por `WelcomeWizard.test.jsx`.
- **Panel de plataforma ve/edita el CRM a medida (Fase 5)**: el detalle de empresa (`platform/companies/[id]`) muestra los módulos con etiqueta amable + el resultado del asistente (lee `Company.onboarding`), y un **editor** (checkboxes agrupados, "cargar los del tipo"/"volver a automático", aviso de huérfanos en vivo). El update de empresa **sanea** `enabledModules` con `sanitizeEnabledModules`. Cubierto por `companies.detail.behavior.test.jsx`.
- **Tema navideño (temporada)**: ambientación de fin de año con un solo interruptor `config/seasonal.js` (`NAVIDAD`). Componentes reutilizables `SnowField` + `ChristmasGlow` + `SantaHat` (`components/seasonal/`) en landing (nieve sobre el header incluido + gorro en el logo), login y dentro del CRM (nieve sutil + saludo en el sidebar). Determinista (sin romper hidratación), `pointer-events-none` y respeta `prefers-reduced-motion`. Se apaga con `NAVIDAD = false`.
- **Negocio sin activar: aviso informativo, nunca "Error"**: cuando un negocio auto-registrado intenta escribir sin haber activado (402 `REGISTRATION_PENDING`), el CRM ya no muestra un toast rojo de error, sino un aviso **informativo** ("activa tu negocio") y abre el chat de soporte prellenado. Centralizado en el cliente de API (`lib/api/auth/client.js`) + un bus de toasts (`lib/toastBus.js`) que, cuando el caso ya se atendió, suprime el toast de error que la pantalla dispararía encima. El `SUBSCRIPTION_OVERDUE` muestra un aviso (warning), no un error.
- **Facturación conectada al plan**: el módulo de facturación del dueño (`GET /company/subscription`) ahora resuelve el **valor a pagar** desde el precio del plan (`PlanConfig`, dinámico y editable en SUPER_PLATFORM) cuando la empresa todavía no tiene un precio pactado (negocio auto-registrado antes de su primer pago), y el **próximo pago** de un negocio sin pagar es su **fecha de registro** (pago pendiente para activar; si ya pasó, sale como vencido). Devuelve también `plan`/`planName`. Cubierto por `companies.own-subscription.spec.ts`.
- **Comprobante de pago 100% interno**: en "Pagar mi plan" (`PayModal`) y en el muro de pago (`PaymentWall`), el botón de enviar comprobante abre el **chat de soporte interno** (adjuntas foto/PDF ahí) en vez de enlazar a un WhatsApp personal. El widget de soporte sube a `z-210` para quedar por encima de los muros (`z-200`) y ser siempre accesible.
- **Horario de citas por sede + días especiales**: el horario de atención se maneja **por local** (cada sede el suyo; sin horario propio hereda el general, con "Usar horario general" para volver a heredarlo) y admite **días especiales** —excepciones por fecha que cambian o cierran una fecha puntual sin afectar los demás días—. Fuente única `resolveBusinessHours(company, date, localId)`, compartida por la disponibilidad de la agenda y la reserva pública (`pegazo.co/booking/<slug>`). Guardado aditivo en `Company.bookingConfig` (`localHours[localId].weekHours` / `dateOverrides`). Agregar/quitar un día especial persiste al instante y no congela el horario semanal de la sede. Cubierto por tests de front (`HoursCard.behavior.test.jsx`) y backend (`appointments.availability.spec.ts`, `companies.hours.spec.ts`).
- **Notificaciones de citas por sede**: en Configuración → Citas y fidelización, el negocio activa/desactiva por sede los recordatorios y confirmaciones (por WhatsApp o correo). Botón **Avisar** por cita que abre WhatsApp con el mensaje escrito (disponible hoy, sin configuración). *En camino:* envío automático desde el número central de Pegazo (recordatorio 24 h antes, confirmación 1 h antes), pendiente de las plantillas aprobadas por Meta.
- **Módulo de Estadísticas 100% responsivo**: Resumen, Comparar meses, Anual, Gastos, Inventario e Impuestos se ven y operan bien en celular, tablet y computador (pestañas con scroll horizontal en móvil, filtros y botones que no desbordan, tablas con scroll propio, gráficos que escalan). Sin cambios de lógica, solo adaptación responsiva.
- **SEO para vender más (keywords + citas)**: se ampliaron las palabras clave de la metadata (`app/layout.js`) con los términos que de verdad busca la gente —contabilidad, software contable, "llevar las cuentas de mi negocio", página de citas, agendar/reservas online, más verticales (spa, parqueaderos, ferreterías, papelerías, veterinarias)— y la descripción ahora nombra contabilidad y citas. Nuevas preguntas en el FAQ de la home (alimentan el `FAQPage` JSON-LD) sobre **llevar las cuentas** y **página de citas**, y `keywords` en el JSON-LD de `SoftwareApplication`. Además, **nuevas landings SEO** `pegazo.co/soluciones/software-de-citas-y-agendamiento` y `pegazo.co/soluciones/llevar-las-cuentas-de-mi-negocio` (entran solas al índice y al sitemap; esta última en lenguaje de dueño de negocio, distinta de `software-contable`). Y **nuevos artículos de blog** `pegazo.co/blog/como-llevar-las-cuentas-de-un-negocio-pequeno` y `pegazo.co/blog/como-organizar-las-citas-de-tu-negocio` (guías paso a paso que enlazan a las landings de cuentas y de citas). Cubierto por `solutions.test.js` y `posts.test.js` (integridad: campos obligatorios, sin slugs/títulos duplicados, `related`/`solutions` válidos —sin enlaces internos rotos—, existen las landings de citas y de cuentas y el artículo nuevo).
- **Enlace de consignaciones sin doble barra (fix)**: la página del banco no quitaba la barra final de `NEXT_PUBLIC_API_URL`, así que el enlace quedaba con `//` (`app//bank/sms/...`) y NestJS/Railway respondía **404 → no entraba ninguna consignación**. Ahora se normaliza igual que en `apiFetch`.
- **La voz ya no deletrea el nombre (fix)**: el banco manda el nombre en MAYÚSCULAS y muchas voces lo leían letra por letra. `toSpokenName` lo pasa a "Tipo Título" antes de leerlo (respeta acentos y ñ). Cubierto por `bankSound.test.js`.
- **Consignaciones reorganizadas (salud + alertas + asistente + verificación)**: el módulo de banco pasó de un simple "Activo" a un **semáforo de salud real** del canal (`GET /bank/health`: recibiendo / sin recibir hace X / enlace viejo / nunca / off); **alertas proactivas** diarias (cron 08:00 Colombia) que avisan por **campana + correo** —una vez por empresa, anti-spam de 7 días vía historial de notificaciones `BANK_HEALTH`, sin migración— cuando el canal se rompe o lleva ≥3 días sin recibir; un **asistente con pasos bloqueados** (no avanza sin confirmar cada paso; valida el correo antes de mostrar el código; dos caminos: **Conectar por primera vez** y **Cambié de llave o de cuenta** —regenera, apaga el ayudante viejo y reconfigura de cero—); y **éxito verificado de verdad** (`GET /bank/verify?since=<ms>`: el último paso pide una transferencia de prueba y consulta en bucle hasta detectarla con el token actual, excluyendo la consignación de prueba del servidor). Cubierto por tests de backend (`bank.isolation.spec.ts` —health + verify—, `bank-health-reminders.spec.ts`) y front (`bank.behavior.test.jsx` —asistente bloqueado + verificación real—).
