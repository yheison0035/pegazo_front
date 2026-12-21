import Link from 'next/link';
import {
  BanknotesIcon,
  ArchiveBoxIcon,
  UsersIcon,
  ReceiptPercentIcon,
  CalendarDaysIcon,
  ChartBarSquareIcon,
  BuildingStorefrontIcon,
  ShieldCheckIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  ShoppingBagIcon,
  BellAlertIcon,
  GiftIcon,
  CreditCardIcon,
  DevicePhoneMobileIcon,
  SparklesIcon,
  ChatBubbleLeftRightIcon,
  TableCellsIcon,
  ScissorsIcon,
  BoltIcon,
  RocketLaunchIcon,
  TruckIcon,
  Cog6ToothIcon,
  Squares2X2Icon,
  CalculatorIcon,
  HeartIcon,
  ClipboardDocumentListIcon,
  ExclamationTriangleIcon,
  MapPinIcon,
  DocumentChartBarIcon,
  ClockIcon,
  XMarkIcon,
  Bars3Icon,
} from '@heroicons/react/24/outline';
import VerticalShowcase from '@/components/landing/VerticalShowcase';
import ClientsMarquee from '@/components/landing/ClientsMarquee';
import ScrollReveal from '@/components/landing/ScrollReveal';
import InstallPrompt from '@/components/pwa/InstallPrompt';
import { getAllSolutions } from '@/content/landings/solutions';
import { REGISTER_WA_TEXT } from '@/lib/api/routes/public';
import { NAVIDAD } from '@/config/seasonal';
import SnowField from '@/components/seasonal/SnowField';
import ChristmasGlow from '@/components/seasonal/ChristmasGlow';

// Cotización directa por WhatsApp (venta punto a punto; los precios se acuerdan
// con cada cliente). Los planes y sus límites siguen aplicados en el CRM.
//
// El número NO está hardcodeado: lo administra el SUPER_PLATFORM_ADMIN desde el
// CRM (Plataforma → Configuración → Landing). La landing lo lee de un endpoint
// público y, si no responde, usa este valor por defecto.
const DEFAULT_LANDING_PHONE = '573133274389';

function buildWhatsapp(phone) {
  // El botón de WhatsApp lleva al ALTA: el bot crea la cuenta en el chat.
  return `https://wa.me/${phone}?text=${encodeURIComponent(REGISTER_WA_TEXT)}`;
}

// Lee el teléfono de la plataforma (endpoint público). Se cachea ~5 min para
// que la landing siga siendo rápida y el cambio se refleje casi al instante.
async function getLandingPhone() {
  const base = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');
  if (!base) return DEFAULT_LANDING_PHONE;
  try {
    const res = await fetch(`${base}/platform-settings/public`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return DEFAULT_LANDING_PHONE;
    const data = await res.json();
    const digits = String(data?.landingPhone || '').replace(/\D/g, '');
    return digits || DEFAULT_LANDING_PHONE;
  } catch {
    return DEFAULT_LANDING_PHONE;
  }
}

// Todo lo que incluye la plataforma (para el plan a la medida).
const INCLUDED = [
  'Punto de venta y facturación',
  'Control de inventario en tiempo real',
  'Variantes (color, talla) y código de barras',
  'Productos por agotarse y agotados',
  'Varios locales, cada uno con su inventario',
  'Clientes (CRM), historial y notas',
  'Cartera y fiado',
  'Apertura y cierre de caja',
  'Gastos, cuentas por pagar y utilidad',
  'IVA e impuestos (Colombia)',
  'Contabilidad: plan de cuentas, libros y estados financieros',
  'Calendario tributario',
  'Cotizaciones y devoluciones',
  'Plan separe (apartados) y membresías',
  'Citas y agenda de servicios',
  'Reservas online desde tu propio enlace',
  'Comisiones y descansos por empleado',
  'Fidelización de clientes',
  'Reportes de ventas y estadísticas',
  'Roles, permisos y auditoría',
  'WhatsApp a tus clientes',
  'Mesas, insumos y recetas (restaurantes)',
  'Aviso de consignaciones en tiempo real',
  'Catálogo web para mostrar o enviar tus productos',
  'Tu tienda online conectada al inventario',
  'Cobros en línea (Wompi) y login con Google',
  'Buscador global (⌘K) e importación por Excel',
  'App instalable en el celular',
  'Personalización de panel, tienda y catálogo',
  'Facturación y nómina electrónica DIAN (muy pronto)',
];

// ── Lo que nos diferencia de la competencia (Siigo, Treinta, Alegra…) ──
const DIFFERENTIATORS = [
  {
    icon: SparklesIcon,
    title: 'Se adapta a CUALQUIER negocio',
    desc: 'Un mismo sistema que cambia según lo que vendes: barbería, consultorio, restaurante, supermercado, moda, parqueadero… La plataforma se ajusta a ti, no al revés.',
  },
  {
    icon: ShoppingBagIcon,
    title: 'Tu tienda online, conectada al inventario',
    desc: 'Vende por internet con tu propia tienda y tu marca, sincronizada con tu stock en tiempo real, con cobros en línea (Wompi). O usa el catálogo web para mostrar y enviar tus productos sin montar una tienda.',
  },
  {
    icon: ReceiptPercentIcon,
    title: 'Facturación electrónica DIAN — muy pronto',
    desc: 'Estamos integrando la factura y nómina electrónica directo ante la DIAN, sin costo por documento. Al vender podrás elegir tiquete o factura electrónica, con notas crédito y envío por correo/WhatsApp con QR. En camino.',
  },
  {
    icon: BellAlertIcon,
    title: 'Aviso de consignaciones en tiempo real',
    desc: 'Cuando te transfieren o consignan, Pegazo te avisa al instante (con voz y notificación) sin revisar el banco. Nadie más lo tiene.',
  },
  {
    icon: GiftIcon,
    title: 'Fideliza y haz volver a tus clientes',
    desc: 'Sellos y premios por visitas, y la lista de clientes por reactivar para escribirles por WhatsApp en un clic. Incluido, sin apps extra.',
  },
];

// ── Todo lo que hace, agrupado por área ──
const FEATURE_GROUPS = [
  {
    icon: BanknotesIcon,
    title: 'Ventas, caja e impuestos',
    items: [
      'Punto de venta rápido e impresión de factura',
      'Medios de pago: efectivo, transferencia, datáfono y fiado',
      'Apertura y cierre de caja con arqueo por día',
      'IVA y precios configurados para Colombia',
      'Cotizaciones, devoluciones y plan separe (apartados)',
    ],
  },
  {
    icon: CreditCardIcon,
    title: 'Préstamos y cobranza (financieras)',
    items: [
      'Préstamos con capital, tasa, plazo y plan de cuotas',
      'Tasa en cascada: por cliente, por producto o por defecto',
      'Mora con días de gracia, abono a capital y liquidación anticipada',
      'Cobradores con su ruta del día y comisión sobre recaudo',
      'Recordatorios al cliente y reportes de cartera por edades',
    ],
  },
  {
    icon: DocumentChartBarIcon,
    title: 'Contabilidad y control financiero',
    items: [
      'Plan de cuentas, libros y estados financieros',
      'Calendario tributario',
      'Gastos, cuentas por pagar y cargos a empleados',
      'Activos (equipos y bienes del negocio)',
      'Resumen contable simple para el dueño',
    ],
  },
  {
    icon: ArchiveBoxIcon,
    title: 'Inventario y multi-local',
    items: [
      'Stock en tiempo real con código de barras',
      'Variantes por color, talla y presentación (kg, und…)',
      'Alertas de productos por agotarse y agotados',
      'Reposición rápida y control de costos',
      'Varios locales, cada uno con su propio inventario',
    ],
  },
  {
    icon: UsersIcon,
    title: 'Clientes, fidelización y citas',
    items: [
      'Ficha, historial, notas y cumpleaños de cada cliente',
      'Cartera y fiado: controla lo que te deben y los abonos',
      'Fidelización con sellos y premios, y membresías',
      'Citas y reservas online desde tu propio enlace',
      'WhatsApp con un clic: cobros, promos y recordatorios',
    ],
  },
  {
    icon: DocumentChartBarIcon,
    title: 'Reportes y decisiones',
    items: [
      'Reporte de ventas por día, semana, mes y sede',
      'Productos más vendidos y por medio de pago',
      'Utilidad real: ingresos vs. gastos',
      'Gráficas y KPIs claros en tu panel de inicio',
      'Rendimiento por empleado y por servicio',
    ],
  },
  {
    icon: ShieldCheckIcon,
    title: 'Equipo, roles y control',
    items: [
      'Permisos por rol (dueño, cajero, barbero…)',
      'Auditoría: registro de quién hizo qué',
      'Comisiones por empleado (servicios y productos)',
      'Cada colaborador ve solo lo que le corresponde',
    ],
  },
  {
    icon: ShoppingBagIcon,
    title: 'Tienda online, catálogo y app',
    items: [
      'Tu tienda con tu marca, conectada al inventario',
      'Catálogo web para mostrar o enviar tus productos (sin pedidos)',
      'Cuentas de clientes (incluso con Google) y sus pedidos',
      'Cobros en línea integrados (Wompi)',
      'Instalable en el celular como app (PWA)',
      'Avisos de consignaciones del banco en tiempo real',
    ],
  },
  {
    icon: SparklesIcon,
    title: 'Personalízalo a tu estilo',
    items: [
      'Colores y tema del panel (CRM) a tu gusto',
      'Tu tienda online con tu logo, colores y portada',
      'El vocabulario cambia según tu negocio',
      'Tú decides qué mostrar y cómo se ve',
    ],
  },
];

// ── Cada tipo de negocio, individual y con lo suyo ──
const VERTICALS = [
  {
    icon: ScissorsIcon,
    name: 'Barberías y salones',
    tag: 'Belleza',
    perks: [
      'Agenda de citas con recordatorios',
      'Comisiones por barbero (cortes y productos)',
      'Fidelización con sellos y premios',
      'Cada barbero ve solo su información',
      'Venta de productos + servicios',
    ],
  },
  {
    icon: HeartIcon,
    name: 'Consultorios y clínicas',
    tag: 'Salud · odontología · estética',
    perks: [
      'Ficha e historial de cada paciente',
      'Agenda de citas con estados y recordatorios',
      'Planes de pago y cartera (abonos)',
      'Registro de tratamientos y servicios realizados',
      'WhatsApp para confirmar la cita',
    ],
  },
  {
    icon: TableCellsIcon,
    name: 'Restaurantes y bares',
    tag: 'Comida y bebida',
    perks: [
      'Menú por categorías',
      'Mesas con estados y cobro',
      'Insumos y recetas',
      'Domicilio, recoger o consumo en el lugar',
      'Ventas rápidas en hora pico',
    ],
  },
  {
    icon: BuildingStorefrontIcon,
    name: 'Supermercados y minimercados',
    tag: 'Retail de alto volumen',
    perks: [
      'Ventas rápidas con código de barras',
      'Inventario grande con alertas de agotados',
      'Reportes de ventas y más vendidos',
      'Fiado, cartera y varios cajeros',
      'Multi-local con inventario por sede',
    ],
  },
  {
    icon: ShoppingBagIcon,
    name: 'Moda, ropa y calzado',
    tag: 'Retail',
    perks: [
      'Variantes por color y talla',
      'Catálogo y tienda online con tu marca',
      'Inventario por sede',
      'Fidelización de clientes',
    ],
  },
  {
    icon: TruckIcon,
    name: 'Distribución y mayoristas',
    tag: 'B2B',
    perks: [
      'Multi-sede con inventario propio',
      'Cartera y fiado por cliente',
      'Reportes por sede',
      'Clientes y cotizaciones',
    ],
  },
  {
    icon: Cog6ToothIcon,
    name: 'Servicios y profesionales',
    tag: 'Servicios',
    perks: [
      'Agenda de citas y reservas online',
      'Clientes con historial',
      'Cotizaciones y cartera',
      'Cobros y recordatorios',
    ],
  },
  {
    icon: ClockIcon,
    name: 'Parqueaderos, guarda cascos y canchas',
    tag: 'Servicios por tiempo',
    perks: [
      'Cobro por tiempo (entrada y salida)',
      'Guarda cascos y objetos',
      'Reserva de canchas por horas',
      'Caja y reportes por sede',
    ],
  },
  {
    icon: BanknotesIcon,
    name: 'Financieras y prestamistas',
    tag: 'Créditos y cobranza',
    perks: [
      'Préstamos con tasa por cliente, producto o empresa',
      'Cuotas diarias, semanales, quincenales o mensuales',
      'Mora automática, abono a capital y refinanciación',
      'Ruta del cobrador con recibo por WhatsApp',
      'Simulador de crédito y reportes de cartera',
    ],
  },
];

// ── Beneficios (por qué te conviene) ──
const BENEFITS = [
  {
    icon: SparklesIcon,
    title: 'Se adapta a tu negocio',
    desc: 'El sistema se amolda a ti, no al revés: cada tipo de negocio ve el vocabulario y las funciones que necesita.',
  },
  {
    icon: BoltIcon,
    title: 'Deja de pagar varias herramientas',
    desc: 'POS, inventario, CRM, citas, reportes y tienda online en un solo lugar y una sola cuenta.',
  },
  {
    icon: MapPinIcon,
    title: 'Controla todo desde donde estés',
    desc: 'En la nube y como app en tu celular. Mira tus ventas y tu negocio en tiempo real.',
  },
  {
    icon: ClockIcon,
    title: 'Empieza en minutos',
    desc: 'Sin instalaciones ni técnicos. Crea tu cuenta, carga tus productos y a vender.',
  },
];

// ── Cómo funciona (3 pasos) ──
const HOW_STEPS = [
  {
    n: '1',
    title: 'Crea tu cuenta y arma tu CRM',
    desc: 'Un asistente te hace unas preguntas rápidas y arma tu CRM a tu medida: solo las funciones que tu negocio necesita. Tu cuenta queda lista al instante.',
  },
  {
    n: '2',
    title: 'Carga tus productos o servicios',
    desc: 'Sube tu inventario, servicios y colaboradores. Si quieres, te ayudamos a montarlo.',
  },
  {
    n: '3',
    title: 'Empieza a vender',
    desc: 'Factura, cobra, gestiona citas, mira tus reportes y activa tu tienda online desde el primer día.',
  },
];

// ── Roadmap ──
const ROADMAP = [
  {
    icon: ReceiptPercentIcon,
    title: 'Factura y nómina electrónica DIAN',
    desc: 'Emisión directa ante la DIAN, sin costo por documento, con el certificado incluido. En integración, muy pronto.',
  },
  {
    icon: SparklesIcon,
    title: 'Editor de tu tienda in-situ',
    desc: 'Personaliza tu tienda online desde el propio sitio, sin saber de tecnología.',
  },
  {
    icon: RocketLaunchIcon,
    title: 'Más verticales y módulos',
    desc: 'Nuevos tipos de negocio y funciones, según lo que necesites.',
  },
];

const FAQ = [
  {
    q: '¿Qué es Pegazo?',
    a: 'Pegazo es un software de gestión en la nube (POS + CRM) para administrar tu negocio: ventas y facturación, inventario, clientes, cartera, citas, reportes y tu propia tienda online. Todo en una sola plataforma, desde el navegador o como app en tu celular.',
  },
  {
    q: '¿Sirve para mi tipo de negocio?',
    a: 'Sí. Pegazo se adapta a barberías y salones, consultorios y clínicas (odontología, estética), restaurantes y bares, supermercados y minimercados, tiendas de ropa, distribución y servicios. El vocabulario y las funciones cambian según lo que vendes.',
  },
  {
    q: '¿Pegazo se adapta a mi negocio o yo me adapto a él?',
    a: 'Pegazo se adapta a TU negocio, no al revés. A diferencia de otros sistemas genéricos a los que te toca amoldarte, aquí eliges tu tipo de negocio y el sistema ajusta el vocabulario (barbero, mesero, paciente…), las funciones y lo que ve cada rol. Trabajas como ya trabajas, pero ordenado.',
  },
  {
    q: '¿Cómo sabe Pegazo qué funciones poner en mi CRM?',
    a: 'Al registrarte, un asistente guiado te hace unas preguntas sencillas: a qué se dedica tu negocio, tu rubro y unos ajustes de sí/no (si vendes fiado, si agendas citas, si manejas caja por turno, si quieres fidelizar clientes, vender por internet…). Con tus respuestas arma tu CRM a tu medida: solo las funciones que necesitas, ordenadas, y la cuenta queda lista en el momento. Puedes ajustar todo después.',
  },
  {
    q: '¿Puedo manejar varios locales o sedes?',
    a: 'Sí. Puedes tener varias sedes desde una sola cuenta, y cada local con su propio inventario, ventas, caja y reportes, con control de roles para tu equipo.',
  },
  {
    q: '¿Necesito instalar algo o un técnico?',
    a: 'No. Pegazo funciona en la nube desde cualquier navegador y se instala como app en tu celular (PWA). Creas tu cuenta, cargas tus productos y empiezas a vender en minutos.',
  },
  {
    q: '¿Me ayudan a montar mi negocio en el sistema?',
    a: 'Sí. Te acompañamos para configurar tu negocio y cargar tu inventario, servicios y colaboradores. Además puedes importar tus productos y clientes desde Excel para arrancar rápido.',
  },
  {
    q: '¿Incluye tienda online?',
    a: 'Sí. Tu tienda online se conecta a tu inventario en tiempo real y usa tu marca (logo y colores). Tú eliges qué productos publicar y tus clientes crean su cuenta y siguen sus pedidos. También tienes un catálogo web para mostrar o enviar tus productos sin montar otra plataforma.',
  },
  {
    q: '¿Puedo controlar el fiado y la cartera?',
    a: 'Sí. Registras ventas a crédito (fiado) por cuotas, ves cuánto te debe cada cliente y desde cuándo, los abonos y el saldo, con recordatorios automáticos al cliente. Y haces el cierre de caja con arqueo cada día.',
  },
  {
    q: '¿Pegazo me sirve para llevar las cuentas de mi negocio?',
    a: 'Sí. Pegazo lleva las cuentas por ti sin que seas contador: registra ventas, gastos e ingresos, te muestra cuánto entró y cuánto salió, las utilidades y el estado de tu caja día a día. Además incluye contabilidad con plan de cuentas, libros, estados financieros y calendario tributario. Olvídate del cuaderno y del Excel.',
  },
  {
    q: '¿Tengo una página de citas para que mis clientes reserven?',
    a: 'Sí. Cada negocio tiene su propia página de citas y reservas online, con tu enlace y tu marca, para que tus clientes agenden solos desde el celular a cualquier hora. Tú ves la agenda por sede y por profesional, con recordatorios automáticos por WhatsApp o correo para reducir inasistencias. Perfecto para barberías, salones, spa, consultorios y servicios.',
  },
  {
    q: '¿Maneja comisiones y permisos por empleado?',
    a: 'Sí. Calcula comisiones por empleado (por ejemplo, cortes y productos de un barbero) automáticamente, y defines roles y permisos para que cada persona vea y haga solo lo que le corresponde, con auditoría de acciones.',
  },
  {
    q: '¿Qué medios de pago acepta?',
    a: 'Efectivo, transferencia, datáfono (tarjeta) y fiado. En la tienda online, además, cobros en línea con Wompi a tu propio banco. Y te avisa en tiempo real cuando te transfieren o consignan.',
  },
  {
    q: '¿Mis datos están seguros y respaldados?',
    a: 'Sí. Tu información vive en la nube, cifrada y respaldada, accesible solo para ti y tu equipo con sus permisos. No dependes de un computador: si se daña o lo cambias, tus datos siguen ahí.',
  },
  {
    q: '¿Cuánto cuesta y hay permanencia?',
    a: 'Un solo plan, Órbita, con acceso a toda la plataforma y usuarios, sedes y productos ilimitados. Escríbenos por WhatsApp para conocer el valor y activarte. En pesos colombianos, sin permanencia. Cancela cuando quieras.',
  },
  {
    q: '¿Pegazo factura electrónicamente ante la DIAN?',
    a: 'Muy pronto. Estamos integrando la factura y la nómina electrónica directo ante la DIAN, sin costo por documento y con el certificado incluido: al vender podrás elegir tiquete o factura electrónica, generar notas crédito y enviarla por correo o WhatsApp con su QR. Mientras tanto, facturas y gestionas todo tu negocio con normalidad.',
  },
];

function buildJsonLd(phone) {
  return {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': 'https://pegazo.co/#organization',
      name: 'Pegazo',
      url: 'https://pegazo.co',
      logo: 'https://pegazo.co/images/logo_pegazo.png',
      image: 'https://pegazo.co/images/logo_pegazo.png',
      slogan: 'Todo tu negocio, en un solo lugar',
      description:
        'Software en la nube para gestionar negocios: ventas, inventario, clientes, gastos, citas, reportes y tienda online.',
      // Perfiles oficiales de la marca: ayuda a Google a entender que "Pegazo"
      // es esta empresa (entidad de marca), no el caballo "pegaso". URLs
      // canónicas, sin parámetros de rastreo.
      sameAs: [
        'https://www.instagram.com/pegazocrm',
        'https://www.facebook.com/share/1eCQtNYPgr/',
        'https://www.youtube.com/@PegazoApp',
        'https://www.tiktok.com/@pegazocrm',
      ],
      areaServed: { '@type': 'Country', name: 'Colombia' },
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        telephone: `+${phone}`,
        availableLanguage: ['es'],
        url: `https://wa.me/${phone}`,
      },
    },
    {
      '@type': 'WebSite',
      '@id': 'https://pegazo.co/#website',
      url: 'https://pegazo.co',
      name: 'Pegazo',
      inLanguage: 'es-CO',
      publisher: { '@id': 'https://pegazo.co/#organization' },
    },
    {
      '@type': 'SoftwareApplication',
      name: 'Pegazo',
      applicationCategory: 'BusinessApplication',
      applicationSubCategory: 'POS, CRM, Inventario, Contabilidad, Citas, Ecommerce',
      operatingSystem: 'Web, iOS, Android',
      keywords:
        'CRM, punto de venta, POS, software de facturación, control de inventario, contabilidad, software contable, llevar las cuentas de mi negocio, página de citas, agendar citas online, reservas online, software para barberías, software para restaurantes, software para consultorios, tienda online, software para pymes Colombia',
      url: 'https://pegazo.co',
      inLanguage: 'es-CO',
      image: 'https://pegazo.co/images/logo_pegazo.png',
      screenshot: 'https://pegazo.co/images/logo_pegazo.png',
      publisher: { '@id': 'https://pegazo.co/#organization' },
      description:
        'Plataforma todo en uno para gestionar y hacer despegar tu negocio, con tienda online conectada al inventario.',
      featureList: [
        'Punto de venta y facturación',
        'Control de inventario en tiempo real con multi-local',
        'Clientes (CRM), cartera y fiado',
        'Citas, agenda y reservas online',
        'Cierre de caja y control de gastos',
        'Contabilidad: plan de cuentas, libros y calendario tributario',
        'Reportes de ventas y estadísticas',
        'Fidelización y membresías de clientes',
        'Catálogo web y tienda online conectada al inventario',
        'Roles, permisos y auditoría',
        'Comisiones por empleado',
        'Aviso de consignaciones en tiempo real',
      ],
      offers: {
        '@type': 'Offer',
        priceCurrency: 'COP',
        availability: 'https://schema.org/InStock',
        description:
          'Plan a la medida de tu negocio. Cotiza por WhatsApp, sin permanencia.',
      },
    },
    {
      '@type': 'FAQPage',
      '@id': 'https://pegazo.co/#faq',
      mainEntity: FAQ.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ],
  };
}

// ─────────────────────────────────────────────────────────────
// Mockups visuales (para "mostrar" el sistema sin capturas reales)
// ─────────────────────────────────────────────────────────────
function DashboardMockup() {
  const bars = [40, 62, 52, 78, 96, 70, 88];
  const days = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  return (
    <div className="w-full rounded-2xl border border-white/10 bg-neutral-900 p-4 shadow-2xl">
      {/* barra de ventana */}
      <div className="mb-3 flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
        <span className="ml-3 text-[11px] text-neutral-500">
          pegazo.co · panel
        </span>
      </div>
      {/* stat cards */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { l: 'Ventas hoy', v: '$ 1.284.500', c: 'text-emerald-400' },
          { l: 'Nº de ventas', v: '37', c: 'text-white' },
          { l: 'Por cobrar', v: '$ 320.000', c: 'text-orange-400' },
        ].map((s) => (
          <div key={s.l} className="rounded-xl bg-white/5 px-3 py-2">
            <p className={`text-sm font-bold tabular-nums ${s.c}`}>{s.v}</p>
            <p className="text-[10px] text-neutral-400">{s.l}</p>
          </div>
        ))}
      </div>
      {/* gráfica */}
      <div className="mt-3 rounded-xl bg-white/5 p-3">
        <p className="mb-2 text-[11px] font-medium text-neutral-300">
          Ventas de la semana
        </p>
        {/* Barras: hijas DIRECTAS de un contenedor con altura fija para que el
            height en % se calcule bien. */}
        <div className="flex h-24 items-end gap-2">
          {bars.map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-t bg-gradient-to-t from-orange-600 to-amber-400"
              style={{ height: `${h}%` }}
              title={days[i]}
            />
          ))}
        </div>
        <div className="mt-1 flex gap-2">
          {days.map((d, i) => (
            <span
              key={i}
              className="flex-1 text-center text-[9px] text-neutral-500"
            >
              {d}
            </span>
          ))}
        </div>
      </div>
      {/* por agotarse */}
      <div className="mt-3 rounded-xl bg-white/5 p-3">
        <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-neutral-300">
          <ExclamationTriangleIcon className="h-3.5 w-3.5 text-amber-400" />
          Productos por agotarse
        </div>
        {[
          { n: 'Cera Gold', s: '2 und', c: 'text-amber-400' },
          { n: 'Shampoo 500ml', s: '0 und', c: 'text-red-400' },
        ].map((p) => (
          <div
            key={p.n}
            className="flex items-center justify-between border-t border-white/5 py-1 text-[11px]"
          >
            <span className="text-neutral-300">{p.n}</span>
            <span className={`font-semibold ${p.c}`}>{p.s}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function PhoneStoreMockup() {
  return (
    <div className="mx-auto w-[220px] rounded-[2rem] border-4 border-neutral-800 bg-neutral-950 p-2 shadow-2xl">
      <div className="overflow-hidden rounded-[1.5rem] bg-white">
        {/* header tienda */}
        <div className="flex items-center justify-between bg-neutral-900 px-3 py-2 text-white">
          <span className="text-[11px] font-bold">Mi Tienda</span>
          <div className="flex gap-1.5 text-[10px] text-neutral-300">
            <span>👤</span>
            <span>🛒</span>
          </div>
        </div>
        {/* banner */}
        <div className="bg-gradient-to-r from-orange-600 to-amber-500 px-3 py-4 text-white">
          <p className="text-[11px] font-bold leading-tight">
            Envíos a todo el país
          </p>
          <p className="text-[9px] text-white/80">Con tu marca y tus colores</p>
        </div>
        {/* grid productos */}
        <div className="grid grid-cols-2 gap-2 p-2.5">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="rounded-lg border border-neutral-100 p-1.5 shadow-sm"
            >
              <div className="mb-1 h-12 rounded bg-neutral-100" />
              <div className="h-1.5 w-3/4 rounded bg-neutral-200" />
              <div className="mt-1 flex items-center justify-between">
                <span className="text-[9px] font-bold text-neutral-800">
                  $ 25.000
                </span>
                <span className="rounded bg-orange-500 px-1 text-[8px] font-bold text-white">
                  +
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default async function Landing() {
  const phone = await getLandingPhone();
  const whatsapp = buildWhatsapp(phone);
  const jsonLd = buildJsonLd(phone);

  return (
    <div className="min-h-screen bg-white text-neutral-800">
      <InstallPrompt />
      <ScrollReveal />
      {/* NAVIDAD — nevada en TODA la página: cae sobre las secciones de color y
          también por encima del header sticky (z-50). Va por debajo de los toasts
          (z-100) y no bloquea clics (pointer-events-none). Quitar tras fiestas. */}
      {NAVIDAD && <SnowField fixed count={34} className="z-[60]" />}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* HEADER */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-neutral-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-5">
          <span className="relative inline-block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo_pegazo_sm.png"
              alt="Pegazo"
              width={240}
              height={160}
              fetchPriority="high"
              className="h-9 w-auto sm:h-11"
            />
          </span>
          <nav className="hidden items-center gap-8 text-sm text-neutral-300 md:flex">
            <a href="#diferencia" className="hover:text-white">
              Por qué Pegazo
            </a>
            <a href="#funciones" className="hover:text-white">
              Funciones
            </a>
            <a href="#negocios" className="hover:text-white">
              Para tu negocio
            </a>
            <Link href="/soluciones" className="hover:text-white">
              Soluciones
            </Link>
            <a href="#contadores" className="hover:text-white">
              Contadores
            </a>
            <a href="#planes" className="hover:text-white">
              Planes
            </a>
            <Link href="/blog" className="hover:text-white">
              Blog
            </Link>
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            <Link
              href="/login"
              className="rounded-lg px-3 py-2 text-sm font-semibold text-neutral-200 hover:text-white"
            >
              Iniciar sesión
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-gradient-to-r from-orange-600 to-amber-500 px-4 py-2 text-sm font-semibold text-white shadow hover:opacity-90"
            >
              Crear cuenta
            </Link>
          </div>

          {/* Menú móvil (nativo, sin JS) */}
          <details className="relative md:hidden">
            <summary
              aria-label="Abrir menú de navegación"
              className="flex cursor-pointer list-none items-center rounded-lg border border-white/15 p-2 text-neutral-200 [&::-webkit-details-marker]:hidden"
            >
              <Bars3Icon className="h-6 w-6" />
            </summary>
            <div className="absolute right-0 z-50 mt-2 w-60 rounded-xl border border-white/10 bg-neutral-900 p-2 shadow-2xl">
              {[
                ['#diferencia', 'Por qué Pegazo'],
                ['#funciones', 'Funciones'],
                ['#negocios', 'Para tu negocio'],
                ['#contadores', 'Contadores'],
                ['#planes', 'Planes'],
              ].map(([href, label]) => (
                <a
                  key={href}
                  href={href}
                  className="block rounded-lg px-3 py-2 text-sm text-neutral-200 hover:bg-white/5"
                >
                  {label}
                </a>
              ))}
              <div className="my-2 h-px bg-white/10" />
              <Link
                href="/login"
                className="block rounded-lg px-3 py-2 text-sm text-neutral-200 hover:bg-white/5"
              >
                Iniciar sesión
              </Link>
              <Link
                href="/register"
                className="mt-1 block rounded-lg bg-gradient-to-r from-orange-600 to-amber-500 px-3 py-2 text-center text-sm font-semibold text-white"
              >
                Crear cuenta
              </Link>
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 block rounded-lg border border-white/15 px-3 py-2 text-center text-sm text-neutral-200"
              >
                Registrarme por WhatsApp
              </a>
            </div>
          </details>
        </div>
      </header>

      <main>
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-neutral-900 via-neutral-950 to-black text-white">
        <div className="pz-float absolute -top-24 -left-24 h-96 w-96 rounded-full bg-orange-500 opacity-20 blur-3xl" />
        <div className="pz-float-slow absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-amber-400 opacity-20 blur-3xl" />
        {/* NAVIDAD — fondo de luces (bokeh) rojo/verde/dorado (quitar tras fiestas) */}
        {NAVIDAD && <ChristmasGlow />}

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 sm:py-20 lg:grid-cols-2">
          <div className="text-center lg:text-left">
            {/* NAVIDAD — saludo de fiestas (quitar tras fiestas) */}
            {NAVIDAD && (
              <div className="mb-3">
                <span className="pz-hero-in inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-200">
                  🎄 Felices fiestas de parte de Pegazo
                </span>
              </div>
            )}
            <span className="pz-hero-in mb-5 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-neutral-300">
              <BoltIcon className="h-3.5 w-3.5 text-orange-400" /> El sistema que
              se adapta a TU negocio
            </span>
            <h1 className="pz-hero-in pz-hero-in-2 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Todo tu negocio,{' '}
              <span className="pz-shimmer bg-gradient-to-r from-orange-500 via-amber-300 to-orange-500 bg-clip-text text-transparent">
                en un solo lugar
              </span>
            </h1>
            <p className="pz-hero-in pz-hero-in-2 mx-auto mt-5 max-w-xl text-lg text-neutral-300 lg:mx-0">
              Ventas, inventario, clientes, citas, cartera, contabilidad,
              reportes y tu propia <span className="font-semibold text-white">tienda
              online</span>, todo desde la nube.
            </p>
            <p className="pz-hero-in pz-hero-in-2 mx-auto mt-3 max-w-xl text-base text-neutral-300 lg:mx-0">
              Y lo más importante:{' '}
              <span className="font-semibold text-white">
                Pegazo se adapta a tu negocio, no tu negocio a Pegazo
              </span>{' '}
              — como sí te obligan otros sistemas.
            </p>

            <div className="pz-hero-in pz-hero-in-3 mt-8 flex flex-col items-center gap-3 sm:flex-row lg:justify-start">
              <Link
                href="/register"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-7 py-3 font-semibold text-white shadow-lg transition-transform hover:-translate-y-0.5 hover:opacity-95 sm:w-auto"
              >
                <RocketLaunchIcon className="h-5 w-5" /> Crear mi cuenta
              </Link>
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 px-7 py-3 text-center font-semibold text-white hover:bg-white/5 sm:w-auto"
              >
                <ChatBubbleLeftRightIcon className="h-5 w-5" /> Registrarme por WhatsApp
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-neutral-400 lg:justify-start">
              {['En la nube', 'Multi-sede', 'Sin permanencia', 'Hecho para Colombia'].map(
                (t) => (
                  <span key={t} className="flex items-center gap-1.5">
                    <CheckCircleIcon className="h-4 w-4 text-orange-500" /> {t}
                  </span>
                ),
              )}
            </div>
          </div>

          {/* Mockup del panel */}
          <div className="pz-hero-in pz-hero-in-3 pz-float-slow mx-auto w-full max-w-md">
            <DashboardMockup />
          </div>
        </div>
      </section>

      {/* ¿QUÉ ES PEGAZO? (contenido para SEO) */}
      <section data-reveal className="mx-auto max-w-5xl px-5 pt-16 text-center">
        <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
          ¿Qué es Pegazo?
        </p>
        <h2 className="mt-2 text-2xl font-bold text-neutral-900 sm:text-3xl">
          Todo tu negocio en un solo software, en la nube
        </h2>
        <p className="mx-auto mt-4 max-w-3xl text-neutral-600">
          <b>Pegazo</b> es un software de gestión (punto de venta y CRM) para
          administrar tu negocio desde un solo lugar: ventas y facturación,
          control de inventario, clientes, <b>cartera y fiado</b>, cierre de
          caja, citas, reportes y tu propia <b>tienda online</b> conectada al
          inventario. Funciona en cualquier navegador y como app en tu celular.
        </p>

        {/* Beneficios en pills (escaneable) */}
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {[
            '🧩 Todo en uno',
            '🔧 Se adapta a tu negocio',
            '☁️ En la nube + app',
            '📵 Sin Excel ni varias apps',
            '🇨🇴 Hecho para Colombia',
          ].map((t) => (
            <span
              key={t}
              className="rounded-full border border-neutral-200 bg-neutral-50 px-3.5 py-1.5 text-sm font-medium text-neutral-700"
            >
              {t}
            </span>
          ))}
        </div>

        {/* Tipos de negocio (contenido para SEO) */}
        <p className="mx-auto mt-6 max-w-2xl text-sm text-neutral-500">
          Ideal para <b>barberías, consultorios, restaurantes, supermercados,
          tiendas de ropa, distribuidoras y servicios</b> — negocios y pymes en
          Colombia que quieren vender más y controlar mejor.
        </p>
      </section>

      {/* DIFERENCIADORES */}
      <section
        id="diferencia"
        data-reveal
        className="mx-auto max-w-7xl px-5 py-20"
      >
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
            Por qué Pegazo y no otro
          </p>
          <h2 className="mt-2 text-3xl font-bold text-neutral-900">
            Lo que nos hace diferentes
          </h2>
          <p className="mt-3 text-neutral-500">
            No es un software genérico más. Pegazo hace cosas que los demás no.
          </p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {DIFFERENTIATORS.map((d) => (
            <div
              key={d.title}
              className="group relative overflow-hidden rounded-3xl border border-neutral-200 bg-gradient-to-br from-neutral-50 to-white p-7 shadow-sm transition hover:border-orange-300 hover:shadow-md"
            >
              <d.icon className="pointer-events-none absolute -right-6 -top-6 h-32 w-32 text-orange-500/10 transition group-hover:scale-110" />
              <span className="inline-flex rounded-2xl bg-gradient-to-br from-orange-600 to-amber-500 p-3 text-white shadow">
                <d.icon className="h-7 w-7" />
              </span>
              <h3 className="mt-4 text-lg font-bold text-neutral-900">
                {d.title}
              </h3>
              <p className="mt-2 text-neutral-600">{d.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* DEMO INTERACTIVA: elige tu negocio y míralo adaptarse */}
      <section
        data-reveal
        className="bg-gradient-to-b from-neutral-50 to-white py-20"
      >
        <div className="mx-auto max-w-7xl px-5">
          <div className="mx-auto max-w-2xl text-center">
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
              <SparklesIcon className="h-3.5 w-3.5" /> Demo en vivo
            </span>
            <h2 className="text-3xl font-bold text-neutral-900">
              Elige tu negocio y míralo adaptarse
            </h2>
            <p className="mt-3 text-neutral-500">
              El mismo Pegazo, con el menú, el vocabulario y el catálogo de TU
              negocio. Toca un tipo y compruébalo.
            </p>
          </div>
          <div className="mt-10">
            <VerticalShowcase />
          </div>
        </div>
      </section>

      {/* CLIENTES — slider automático con los negocios registrados */}
      <ClientsMarquee />

      {/* SHOWCASE / MÍRALO POR DENTRO */}
      <section className="relative overflow-hidden bg-neutral-950 py-20 text-white">
        {/* NAVIDAD — fondo de luces (quitar tras fiestas) */}
        {NAVIDAD && <ChristmasGlow />}
        <div className="relative mx-auto max-w-7xl px-5">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-orange-400">
              Así se ve
            </p>
            <h2 className="mt-2 text-3xl font-bold">Míralo por dentro</h2>
            <p className="mt-3 text-neutral-400">
              Un panel claro con tus números en tiempo real y una tienda online
              con tu marca. Desde el navegador o como app en tu celular.
            </p>
          </div>
          <div className="mt-12 grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-orange-400">
                Panel · Inicio
              </p>
              <h3 className="mt-1.5 text-xl font-bold">
                Tu negocio en una sola pantalla
              </h3>
              <ul className="mt-4 space-y-2.5">
                {[
                  'Ventas del día y de la semana con gráfica',
                  'Cuánto te deben (cartera) y cuánto entró por cada medio de pago',
                  'Productos por agotarse y agotados, para reponer a tiempo',
                  'Cierre de caja y reportes con un clic',
                ].map((t) => (
                  <li key={t} className="flex items-start gap-2 text-neutral-300">
                    <CheckCircleIcon className="mt-0.5 h-5 w-5 flex-none text-orange-500" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mx-auto w-full max-w-md">
              <DashboardMockup />
            </div>

            <div className="order-4 mx-auto lg:order-3">
              <PhoneStoreMockup />
            </div>
            <div className="order-3 lg:order-4">
              <p className="text-xs font-bold uppercase tracking-wider text-orange-400">
                Tienda online
              </p>
              <h3 className="mt-1.5 text-xl font-bold">
                Tu tienda online, con tu marca
              </h3>
              <ul className="mt-4 space-y-2.5">
                {[
                  'Con tu logo, colores y productos',
                  'Sincronizada con tu inventario en tiempo real',
                  'Tus clientes crean cuenta (incluso con Google) y siguen su pedido',
                  'Cobros en línea y avisos de pago al instante',
                ].map((t) => (
                  <li key={t} className="flex items-start gap-2 text-neutral-300">
                    <CheckCircleIcon className="mt-0.5 h-5 w-5 flex-none text-orange-500" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-12 text-center">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-7 py-3 font-semibold text-white shadow-lg transition hover:opacity-90"
            >
              <RocketLaunchIcon className="h-5 w-5" /> Crear mi cuenta
            </Link>
            <p className="mt-3 text-sm text-neutral-500">
              Pruébalo con tu propio negocio en minutos.
            </p>
          </div>
        </div>
      </section>

      {/* FUNCIONES por área */}
      <section
        id="funciones"
        data-reveal
        className="mx-auto max-w-7xl px-5 py-20"
      >
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
            Funciones
          </p>
          <h2 className="mt-2 text-3xl font-bold text-neutral-900">
            Todo lo que tu negocio necesita
          </h2>
          <p className="mt-3 text-neutral-500">
            Un solo sistema para vender, controlar y crecer — en lugar de pagar y
            aprender varias herramientas sueltas.
          </p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {FEATURE_GROUPS.map((g) => (
            <div
              key={g.title}
              className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm transition hover:border-orange-300 hover:shadow-md"
            >
              <span className="inline-flex rounded-xl bg-orange-50 p-2.5 text-orange-600">
                <g.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-3 font-bold text-neutral-900">{g.title}</h3>
              <ul className="mt-3 space-y-1.5">
                {g.items.map((it) => (
                  <li key={it} className="flex items-start gap-2 text-sm">
                    <CheckCircleIcon className="mt-0.5 h-4 w-4 flex-none text-orange-500" />
                    <span className="text-neutral-600">{it}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* POR VERTICAL (individual) */}
      <section id="negocios" data-reveal className="bg-neutral-50 py-20">
        <div className="mx-auto max-w-7xl px-5">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
              Tu tipo de negocio
            </p>
            <h2 className="mt-2 text-3xl font-bold text-neutral-900">
              Hecho para tu tipo de negocio
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-neutral-600">
              <b className="text-neutral-800">
                Pegazo se adapta a tu negocio, no tu negocio a Pegazo.
              </b>{' '}
              Cada tipo ve el vocabulario y las funciones que necesita — no un
              sistema genérico al que te toca amoldarte. Elige el tuyo:
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {VERTICALS.map((v) => (
              <div
                key={v.name}
                className="flex flex-col rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-orange-300 hover:shadow-md"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex flex-none rounded-xl bg-neutral-900 p-2.5 text-white">
                    <v.icon className="h-6 w-6" />
                  </span>
                  <div>
                    <h3 className="font-bold text-neutral-900">{v.name}</h3>
                    <p className="text-[11px] font-medium uppercase tracking-wide text-orange-600">
                      {v.tag}
                    </p>
                  </div>
                </div>
                <ul className="mt-4 space-y-1.5">
                  {v.perks.map((p) => (
                    <li key={p} className="flex items-start gap-2 text-sm">
                      <CheckCircleIcon className="mt-0.5 h-4 w-4 flex-none text-orange-500" />
                      <span className="text-neutral-600">{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PÁGINA PÚBLICA / DEMOS EN VIVO */}
      <section id="demos" data-reveal className="mx-auto max-w-7xl px-5 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full bg-orange-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-orange-700">
            Nuevo
          </span>
          <h2 className="mt-3 text-3xl font-bold text-neutral-900">
            Tu propia página para mostrar o vender
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-neutral-500">
            Cada negocio recibe una página web pública, lista para compartir por
            WhatsApp o redes. Se adapta sola a tu tipo de negocio. Míralas en
            vivo:
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            {
              emoji: '🍽️',
              title: 'Menú digital',
              desc: 'Restaurantes y comida: tu carta por categorías, con fotos, precios y descripción. Solo para ver, sin pedidos.',
              cta: 'Ver menú demo',
              href: 'https://pegazo.co/menu/demorestaurante',
            },
            {
              emoji: '🛍️',
              title: 'Catálogo web',
              desc: 'Tiendas y productos: catálogo por categorías con fotos y zoom. Compártelo con tus clientes al instante.',
              cta: 'Ver catálogo demo',
              href: 'https://pegazo.co/catalog/europeatvstore',
            },
            {
              emoji: '📅',
              title: 'Agenda de citas',
              desc: 'Servicios (barbería, odontología, spa…): tus clientes agendan solos y te llega la cita por WhatsApp.',
              cta: 'Ver citas demo',
              href: 'https://pegazo.co/booking/ragnorbarber',
            },
          ].map((d) => (
            <div
              key={d.title}
              className="flex flex-col rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-orange-300 hover:shadow-md"
            >
              <div className="text-4xl">{d.emoji}</div>
              <h3 className="mt-3 text-lg font-bold text-neutral-900">
                {d.title}
              </h3>
              <p className="mt-1.5 flex-1 text-sm text-neutral-500">{d.desc}</p>
              <a
                href={d.href}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-neutral-800"
              >
                {d.cta} →
              </a>
            </div>
          ))}
        </div>

        {/* Tienda online */}
        <div className="mt-8 flex flex-col items-center gap-4 rounded-3xl border border-neutral-200 bg-gradient-to-br from-neutral-50 to-white p-8 text-center sm:flex-row sm:text-left">
          <div className="text-5xl">🛒</div>
          <div className="flex-1">
            <h3 className="text-xl font-bold text-neutral-900">
              ¿Quieres vender en línea? Tienda online incluida
            </h3>
            <p className="mt-1.5 text-sm text-neutral-500">
              Da el siguiente paso: tu tienda con carrito, pagos y pedidos — con
              tu propio dominio. Disponible para cualquier tipo de negocio que
              venda productos (supermercado, ropa, calzado, droguería,
              restaurante y más). La activas cuando quieras.
            </p>
          </div>
          <a
            href="#contacto"
            className="inline-flex flex-none items-center justify-center rounded-xl bg-orange-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-700"
          >
            Quiero mi tienda
          </a>
        </div>
      </section>

      {/* TODOS LOS TIPOS DE NEGOCIO */}
      <section data-reveal className="bg-neutral-50 py-20">
        <div className="mx-auto max-w-7xl px-5">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold text-neutral-900">
              Funciona para tu negocio, sea cual sea
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-neutral-500">
              39 tipos de negocio, cada uno con sus funciones y su página
              pública adaptada. ¿No ves el tuyo? Lo configuramos.
            </p>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {[
              ['🏪', 'Comercio'],
              ['🛒', 'Supermercado'],
              ['💊', 'Droguería'],
              ['👕', 'Tienda de ropa'],
              ['👟', 'Calzado'],
              ['🥦', 'Fruver'],
              ['🥩', 'Carnicería'],
              ['☕', 'Cafetería'],
              ['🌸', 'Floristería'],
              ['🎪', 'Feria / eventos'],
              ['🍽️', 'Restaurante'],
              ['🍔', 'Comida rápida'],
              ['💈', 'Barbería / servicios'],
              ['🦷', 'Odontología'],
              ['📞', 'Televentas'],
              ['🛍️', 'E-commerce'],
              ['🚚', 'Distribución'],
              ['🚗', 'Lavado de autos'],
              ['⚽', 'Canchas sintéticas'],
              ['🪖', 'Guarda cascos'],
            ].map(([emoji, label]) => (
              <div
                key={label}
                className="flex items-center gap-2.5 rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm transition hover:border-orange-300 hover:shadow-sm"
              >
                <span className="text-xl">{emoji}</span>
                <span className="font-semibold text-neutral-700">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BENEFICIOS */}
      <section data-reveal className="mx-auto max-w-7xl px-5 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
            Ventajas
          </p>
          <h2 className="mt-2 text-3xl font-bold text-neutral-900">
            Por qué te conviene
          </h2>
          <p className="mt-3 text-neutral-500">
            Menos herramientas, menos complicaciones y un sistema que trabaja
            como trabaja tu negocio.
          </p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((b) => (
            <div key={b.title} className="text-center sm:text-left">
              <span className="inline-flex rounded-xl bg-orange-50 p-3 text-orange-600">
                <b.icon className="h-7 w-7" />
              </span>
              <h3 className="mt-4 font-semibold text-neutral-900">{b.title}</h3>
              <p className="mt-1.5 text-sm text-neutral-500">{b.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CÓMO FUNCIONA */}
      <section data-reveal className="bg-neutral-50 py-20">
        <div className="mx-auto max-w-5xl px-5">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
              Cómo empezar
            </p>
            <h2 className="mt-2 text-3xl font-bold text-neutral-900">
              Empieza en 3 pasos
            </h2>
            <p className="mt-3 text-neutral-500">
              Sin instalaciones ni complicaciones. Hoy mismo estás vendiendo.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {HOW_STEPS.map((s) => (
              <div
                key={s.n}
                className="relative rounded-2xl border border-neutral-200 bg-white p-6 text-center shadow-sm"
              >
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-orange-600 to-amber-500 text-lg font-bold text-white shadow">
                  {s.n}
                </span>
                <h3 className="mt-4 font-semibold text-neutral-900">
                  {s.title}
                </h3>
                <p className="mt-1.5 text-sm text-neutral-500">{s.desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-7 py-3 font-semibold text-white shadow-lg hover:opacity-90"
            >
              <RocketLaunchIcon className="h-5 w-5" /> Crear mi cuenta
            </Link>
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-neutral-300 px-7 py-3 font-semibold text-neutral-700 hover:bg-neutral-50"
            >
              <ChatBubbleLeftRightIcon className="h-5 w-5" /> Registrarme por WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* PRÓXIMAMENTE */}
      <section className="relative overflow-hidden bg-neutral-950 py-20 text-white">
        {/* NAVIDAD — fondo de luces (quitar tras fiestas) */}
        {NAVIDAD && <ChristmasGlow />}
        <div className="relative mx-auto max-w-7xl px-5">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/40 bg-orange-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-orange-400">
              <RocketLaunchIcon className="h-3.5 w-3.5" /> Próximamente
            </span>
            <h2 className="mt-3 text-3xl font-bold">Esto es solo el comienzo</h2>
            <p className="mt-3 text-neutral-400">
              Pegazo crece contigo. Estas son algunas funciones que se vienen.
            </p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {ROADMAP.map((r) => (
              <div
                key={r.title}
                className="rounded-2xl border border-white/10 bg-white/5 p-6"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex rounded-xl bg-white/10 p-2.5 text-orange-400">
                    <r.icon className="h-6 w-6" />
                  </span>
                  <span className="rounded-full bg-orange-500/15 px-2 py-0.5 text-[11px] font-semibold text-orange-300">
                    Pronto
                  </span>
                </div>
                <h3 className="mt-4 font-semibold text-white">{r.title}</h3>
                <p className="mt-1.5 text-sm text-neutral-400">{r.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PLAN A TU MEDIDA (cotización por WhatsApp) */}
      {/* COMPARATIVA */}
      <section className="mx-auto max-w-7xl px-5 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
            Comparación
          </p>
          <h2 className="mt-2 text-3xl font-bold text-neutral-900">
            ¿Por qué Pegazo y no otro?
          </h2>
          <p className="mt-3 text-neutral-500">
            Los demás se enfocan en la contabilidad. Pegazo está hecho para{' '}
            <b className="text-neutral-700">vender</b>: se adapta a tu tipo de
            negocio y trae tu tienda online conectada al inventario. Compara y
            decide.
          </p>
        </div>

        <div className="mt-10 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-sm">
            <thead>
              <tr>
                <th className="p-3 text-left font-medium text-neutral-500"></th>
                <th className="rounded-t-xl bg-gradient-to-br from-orange-600 to-amber-500 p-3 text-center font-bold text-white">
                  Pegazo
                </th>
                <th className="p-3 text-center font-semibold text-neutral-500">
                  Alegra
                </th>
                <th className="p-3 text-center font-semibold text-neutral-500">
                  Siigo
                </th>
                <th className="p-3 text-center font-semibold text-neutral-500">
                  Treinta
                </th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Se adapta a tu tipo de negocio', ['Sí, configurable', 'Genérico', 'Genérico', 'Básico']],
                ['Tienda online conectada al inventario', ['Incluida', false, false, false]],
                ['Citas / agenda + fidelización', ['Sí', false, false, false]],
                ['Restaurante: mesas + cocina (KDS)', ['Sí', false, false, false]],
                ['Multi-sede con inventario por local', ['Sí', 'Sí', 'Sí', 'Limitado']],
                ['Pagos en línea a tu propio banco', ['Sí', false, false, false]],
                ['App en el celular (PWA)', ['Sí', 'Sí', 'Sí', 'Sí']],
                ['Contabilidad y calendario tributario', ['Sí', 'Sí', false, false]],
                ['Catálogo web para mostrar/enviar productos', ['Sí', false, false, false]],
                ['Todo en un solo plan (sin módulos aparte)', ['Sí', false, false, 'Básico']],
              ].map(([label, cells], i) => (
                <tr key={label} className={i % 2 ? 'bg-neutral-50' : ''}>
                  <td className="p-3 text-left font-medium text-neutral-700">
                    {label}
                  </td>
                  {cells.map((c, j) => (
                    <td
                      key={j}
                      className={`p-3 text-center ${
                        j === 0 ? 'bg-orange-50/60 font-semibold text-orange-700' : 'text-neutral-500'
                      }`}
                    >
                      {c === false ? (
                        <XMarkIcon className="mx-auto h-4 w-4 text-neutral-300" />
                      ) : c === true || c === 'Sí' || c === 'Incluida' ? (
                        <span className="inline-flex items-center gap-1">
                          <CheckCircleIcon
                            className={`h-4 w-4 ${j === 0 ? 'text-orange-600' : 'text-emerald-500'}`}
                          />
                          {c !== 'Sí' ? c : ''}
                        </span>
                      ) : (
                        c
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-center text-xs text-neutral-400">
          POS por vertical, inventario, contabilidad, citas, catálogo y tienda
          online — todo en un solo plan. Facturación y nómina electrónica DIAN,
          muy pronto.
        </p>
      </section>

      <section id="planes" className="mx-auto max-w-7xl px-5 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
            Un solo plan
          </p>
          <h2 className="mt-2 text-3xl font-bold text-neutral-900">
            Plan Órbita: todo tu negocio, sin límites
          </h2>
          <p className="mt-3 text-neutral-500">
            Un único plan con acceso a TODA la plataforma: usuarios, sedes y
            productos ilimitados. Crea tu cuenta y empieza; si tienes dudas, te
            asesoramos.
          </p>
        </div>

        <div className="mx-auto mt-12 max-w-6xl overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm">
          {/* Cabecera: marca + accesos destacados + CTA (fondo oscuro) */}
          <div className="relative overflow-hidden bg-gradient-to-br from-neutral-900 via-neutral-950 to-black p-8 text-white sm:p-10">
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-orange-500 opacity-20 blur-3xl" />
            <div className="relative grid gap-8 lg:grid-cols-2 lg:items-center">
              <div>
                <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-orange-500/15 px-3 py-1 text-sm font-semibold text-orange-400">
                  🪐 Plan Órbita
                </p>
                <h3 className="mt-3 text-3xl font-bold">
                  Todo Pegazo, sin límites
                </h3>
                <p className="mt-3 max-w-md text-neutral-300">
                  Usuarios, sedes y productos ilimitados. Acceso a todo lo que
                  hace Pegazo desde el primer día, sin permanencia.
                </p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="/register"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-6 py-3.5 font-semibold text-white shadow-lg transition hover:opacity-90"
                  >
                    <RocketLaunchIcon className="h-5 w-5" />
                    Crear mi cuenta
                  </Link>
                  <a
                    href={whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-6 py-3.5 text-sm font-semibold text-white/80 transition hover:bg-white/10 hover:text-white"
                  >
                    <ChatBubbleLeftRightIcon className="h-5 w-5" />
                    ¿Dudas? Escríbenos
                  </a>
                </div>
              </div>

              {/* Accesos destacados */}
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <p className="mb-3 text-xs font-bold uppercase tracking-wider text-orange-400">
                  Lo más destacado
                </p>
                <ul className="grid gap-x-5 gap-y-2.5 text-sm text-neutral-200 sm:grid-cols-2">
                  {[
                    'Transferencias en tiempo real',
                    'Catálogo web y tienda online',
                    'Estadísticas y reportes',
                    'Varios locales (multi-sede)',
                    'Crédito/fiado y cartera',
                    'Citas y contabilidad',
                  ].map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <CheckCircleIcon className="mt-0.5 h-4 w-4 flex-none text-orange-400" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Cuerpo: todo lo que incluye, en 3 columnas (con aire) */}
          <div className="p-8 sm:p-10">
            <p className="mb-5 font-semibold text-neutral-900">
              Con Órbita tienes acceso a TODO:
            </p>
            <ul className="grid gap-x-8 gap-y-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {INCLUDED.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm">
                  <CheckCircleIcon className="mt-0.5 h-4 w-4 flex-none text-orange-500" />
                  <span className="text-neutral-600">{f}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-xs text-neutral-400">
              La facturación y nómina electrónica DIAN llegan muy pronto, sin
              costo por documento.
            </p>
          </div>
        </div>

        <p className="mt-8 text-center text-sm text-neutral-400">
          Datos en la nube y respaldados. Te ayudamos a montar tu negocio en el
          sistema.
        </p>
      </section>

      {/* ¿ERES CONTADOR? */}
      <section
        id="contadores"
        data-reveal
        className="relative overflow-hidden bg-gradient-to-br from-[#0b0f19] via-neutral-950 to-black py-20 text-white"
      >
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-orange-600/20 blur-[120px]" />
        <div className="relative mx-auto max-w-7xl px-5">
          {/* Enfoque Empresa | Contador */}
          <div className="mx-auto mb-6 flex w-fit items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1 text-sm">
            <a href="#negocios" className="rounded-full px-4 py-1.5 text-white/60 transition hover:text-white">
              Empresa
            </a>
            <span className="rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-1.5 font-semibold text-white shadow">
              Contador
            </span>
          </div>

          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <h2 className="text-3xl font-black leading-tight sm:text-4xl">
                ¿Eres{' '}
                <span className="bg-gradient-to-r from-orange-400 to-amber-300 bg-clip-text text-transparent">
                  contador
                </span>
                ?
              </h2>
              <p className="mt-4 text-white/70">
                Lleva la contabilidad de todos tus clientes desde un solo lugar:
                los negocios que ya usan Pegazo y también los tuyos externos.
                Regístrate, obtén tu llave y el negocio te enlaza en segundos.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href="/register-contador"
                  className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition hover:from-orange-400 hover:to-amber-400"
                >
                  Regístrate como contador
                </a>
                <a
                  href="/login"
                  className="rounded-xl border border-white/15 px-6 py-3 text-sm font-semibold text-white/80 transition hover:bg-white/10 hover:text-white"
                >
                  Iniciar sesión
                </a>
              </div>
              <p className="mt-4 text-xs text-white/40">
                Tu portafolio, tu llave única con QR, y la contabilidad de cada
                empresa siempre a la mano.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {[
                ['🏢', 'Portafolio multi-empresa', 'Pegazo + externas, en un panel'],
                ['➕', 'Crea empresas', 'Clientes fuera de Pegazo (solo contabilidad)'],
                ['🔑', 'Llave única + QR', 'El negocio te enlaza al instante'],
                ['📒', 'Asientos manuales', 'Partida doble con cuadre automático'],
                ['📥', 'Importar Excel', 'Sube movimientos y se crean los asientos'],
                ['📎', 'Documentos soporte', 'Adjunta facturas y recibos'],
                ['👥', 'Terceros', 'Clientes, proveedores y empleados'],
                ['📊', 'Estados financieros', 'Resultados, balance y flujo de caja'],
                ['📚', 'Libros', 'Diario, mayor, balance de prueba y auxiliar'],
                ['🏛️', 'Activos fijos', 'Registro y depreciación en los libros'],
                ['🧾', 'Impuestos', 'IVA, retención en la fuente e ICA'],
                ['📅', 'Calendario tributario', 'Vencimientos según NIT y régimen, con avisos'],
                ['⚖️', 'Obligaciones DIAN', '¿Debe declarar renta? y qué presentar'],
                ['📄', 'Borrador de renta', 'Consolidado anual e impuesto estimado'],
                ['💼', 'Nómina y conciliación', 'Asiento de nómina y cuadre bancario'],
                ['🔒', 'Cierre de periodo', 'Blinda los meses ya declarados'],
                ['📤', 'Exporta a Excel', 'Libros y estados descargables'],
              ].map(([emoji, title, desc]) => (
                <div
                  key={title}
                  className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5"
                >
                  <span className="text-lg leading-none" aria-hidden>
                    {emoji}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white">{title}</p>
                    <p className="text-[11px] text-white/50">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-neutral-50 py-20">
        <div className="mx-auto max-w-3xl px-5">
          <h2 className="text-center text-3xl font-bold text-neutral-900">
            Preguntas frecuentes
          </h2>
          <div className="mt-10 space-y-3">
            {FAQ.map((f, i) => (
              <details
                key={f.q}
                open={i === 0}
                className="group rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm"
              >
                <summary className="flex cursor-pointer items-center justify-between font-semibold text-neutral-900">
                  {f.q}
                  <span className="text-orange-500 transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm text-neutral-600">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section
        id="contacto"
        className="relative overflow-hidden bg-gradient-to-br from-orange-600 to-amber-500 py-20 text-white"
      >
        <div className="absolute -bottom-20 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-white opacity-10 blur-3xl" />
        <div className="relative mx-auto max-w-3xl px-5 text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">
            Haz despegar tu negocio con Pegazo
          </h2>
          <p className="mt-4 text-white/90">
            Todo tu negocio, en un solo lugar. Escríbenos y te armamos el plan a
            tu medida.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/register"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-950 px-8 py-3.5 font-semibold text-white shadow-lg hover:bg-neutral-800 sm:w-auto"
            >
              <RocketLaunchIcon className="h-5 w-5" /> Crear mi cuenta
            </Link>
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/40 px-8 py-3.5 text-center font-semibold text-white hover:bg-white/10 sm:w-auto"
            >
              <ChatBubbleLeftRightIcon className="h-5 w-5" /> Registrarme por WhatsApp
            </a>
            <Link
              href="/login"
              className="w-full rounded-xl border border-white/40 px-8 py-3.5 text-center font-semibold text-white hover:bg-white/10 sm:w-auto"
            >
              Iniciar sesión
            </Link>
          </div>
        </div>
      </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-neutral-950 py-10 text-neutral-400">
        {/* Soluciones por tipo de negocio (enlazado interno SEO) */}
        <div className="mx-auto mb-8 max-w-6xl px-5">
          <p className="text-sm font-semibold text-neutral-300">
            Soluciones por tipo de negocio
          </p>
          <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3 lg:grid-cols-4">
            {getAllSolutions().map((s) => (
              <Link
                key={s.slug}
                href={`/soluciones/${s.slug}`}
                className="text-neutral-400 hover:text-white"
              >
                {s.eyebrow}
              </Link>
            ))}
          </div>
          <Link
            href="/soluciones"
            className="mt-3 inline-block text-sm font-semibold text-orange-400 hover:text-orange-300"
          >
            Ver todas las soluciones →
          </Link>
        </div>
        <div className="mx-auto mb-8 h-px max-w-6xl bg-white/10" />
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 sm:flex-row">
          <div className="flex flex-col items-center gap-1 sm:items-start">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo_pegazo_sm.png"
              alt="Pegazo"
              width={240}
              height={160}
              loading="lazy"
              className="h-10 w-auto"
            />
            <p className="text-xs text-neutral-500">
              Todo tu negocio, en un solo lugar.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm">
            <a href="#diferencia" className="hover:text-white">
              Por qué Pegazo
            </a>
            <a href="#funciones" className="hover:text-white">
              Funciones
            </a>
            <Link href="/soluciones" className="hover:text-white">
              Soluciones
            </Link>
            <a href="#contadores" className="hover:text-white">
              Contadores
            </a>
            <a href="#planes" className="hover:text-white">
              Planes
            </a>
            <Link href="/blog" className="hover:text-white">
              Blog
            </Link>
            <Link href="/login" className="hover:text-white">
              Iniciar sesión
            </Link>
          </div>
        </div>
        <p className="mt-8 text-center text-xs text-neutral-600">
          © {new Date().getFullYear()} Pegazo. Todos los derechos reservados.
        </p>
      </footer>
    </div>
  );
}
