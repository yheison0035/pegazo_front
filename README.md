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

**Mismo asistente por WhatsApp.** El bot de captación (`platform-leads` en el backend) usa el **mismo motor** para armar el CRM y, al terminar, **crea la cuenta igual que el register web** (`selfRegistered`, plan gratis) y **le entrega los accesos por el mismo chat**: link de ingreso (`FRONTEND_URL/login`), correo y una contraseña generada (que el cliente cambia al entrar). Así el cliente puede entrar ya, exactamente como si se hubiera registrado por la web; soporte lo activa con el pago. El motor compartido vive en `platform-leads/onboarding-recommend.ts` (espejo de `recommendSetup` sobre `BUSINESS_TYPE_MODULES`); el mensaje de accesos es `accountReadyReply` en `conversation-engine.ts`. Si el correo ya tuviera cuenta, no duplica: deja el cierre genérico para que una persona ayude.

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
- **Citas (`appointments`)** — agenda, disponibilidad, **booking público por slug**, confirmación del cliente.
- **Días de descanso** — ausencias y horarios por empleado.
- **Mesas (`mesas`)** + **Cocina (`kitchen`/comandas)** — mesero toma pedido como tarjetas, cocina en KDS, caja cobra toda la mesa en una venta.
- **Parqueadero (`parking`)** / **Guarda-cascos (`storage`)** — ingreso/salida con tarifa dinámica; todo el cobro en un solo punto.

### Finanzas
- **Gastos** y **Categorías de gasto**.
- **Gastos fijos** — recurrentes; al marcarlos pagados crean el gasto.
- **Cuentas por pagar (`payables`)**.
- **Cargos a empleados (`employee-charges`)** — membresía/préstamo/producto descontado al empleado; y sus categorías.
- **Impuestos** — base gravable + IVA (si la empresa es responsable de IVA).
- **Banco (`bank`)** — detecta **consignaciones por SMS de Bancolombia** reenviado (vía Apps Script, token por sede) y las concilia; avisa hits a tokens rotados.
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
- **Configuración (`settings`)** — marca (tema/color/tipografía), correo propio (SMTP), políticas de caja, loyalty, recordatorios, terminología, horarios, perfil fiscal.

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
- **WhatsApp**: Cloud API de Meta (OTP por plantilla; facturas y recordatorios por enlace). Indicativo Colombia automático.
- **Factura en PDF**: generada con **pdfmake** (sin navegador). Replica la tirilla POS: logo, datos de empresa/local, régimen de IVA, sello de plan separe, método de pago, vendedor, cliente, ítems, totales (abonado/saldo), **QR de verificación** (`pegazo.co/verifyCodeSale`) y pie legal. El logo y el QR se incrustan como imagen; el correo muestra el logo del local que la envía.
- **Facturación y Nómina electrónica DIAN**: vía una **Pegazo Fiscal API externa** (Pegazo actúa como Proveedor Tecnológico). Factura, notas crédito/débito, nómina, representación gráfica y CUFE/QR los entrega esa API. Distingue habilitación (sandbox) vs producción. *Se libera por empresa cuando el certificado del PT está cargado.*
- **Pagos**: **Wompi** para la suscripción de Pegazo y para la tienda de cada empresa (firma de integridad, webhook, confirmación).
- **Imágenes**: **Cloudinary**. **Google Drive**: carpeta automática por producto. **QR**: servicio externo `api.qrserver.com`.
- **Tiempo real**: SSE (no WebSocket) + sondeo para la campana de notificaciones. **Web Push** (VAPID) en la PWA.
- **Plataforma (super-admin)**: alta de empresas, planes y gates de módulos por plan, cupones, comunicados segmentados, soporte (hilo por empresa), auditoría, impersonación ("entrar como" empresa), cobros/renovaciones, generación automática de descripciones de producto.
- **Seguridad**: JWT con rol y sede **releídos de la BD en cada request** (los cambios de rol y la **suspensión por impago** aplican al instante); rate limiting; interceptor que corta el acceso a empresas con suscripción vencida.

### Roles
`SUPER_PLATFORM_ADMIN` (plataforma), `SUPER_ADMIN`/`ADMIN`/`COORDINADOR` (dueño/gestión), `ASESOR`, `AUXILIAR`, `BODEGUERO`, `VENTAS`, `CAJA`, `RECEPCIONISTA`, `BARBERO`/`PROFESIONAL`, `MESERO`, `COCINERO`, `COBRADOR`, `ANALISTA`, `CONTADOR` (independiente).

---

## 6. Contenido y SEO (para marketing)

- **Blog**: `src/content/blog/posts.js` (CRM). Cada post: `slug`, `title`, `description`, `keywords`, `date`, `intro`, `sections[{h2, body[], list?}]`, `faq[]`, y `solutions[]` (enlaza a páginas de solución). Motor genera metadata, JSON-LD (BlogPosting + Breadcrumb + FAQPage), enlaces internos y sitemap. Publica en `pegazo.co/blog/<slug>`.
- **Soluciones (landing SEO por vertical/keyword)**: `src/content/landings/solutions.js`. Cada una: `slug`, `eyebrow`, `metaTitle`, `h1`, `metaDescription`, `keywords`, `intro`, `features[[título,desc]]`, `closing`, `faq[[q,a]]`, `related[]`. Publica en `pegazo.co/soluciones/<slug>`; entra sola al índice `/soluciones` y al sitemap.
- Regla: **cada página es única** (Google penaliza contenido duplicado). Vocabulario y ejemplos específicos de cada negocio.

---

## 7. Cómo mantener este documento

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
