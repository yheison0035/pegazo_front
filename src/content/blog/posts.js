// Contenido del blog de Pegazo. Cada artículo es un objeto con su SEO (title,
// description, keywords, fecha) y un cuerpo por secciones (h2 + párrafos + lista
// opcional), que renderiza la página del artículo. Para agregar un artículo,
// añade un objeto a POSTS con un `slug` único.
//
// Buenas prácticas SEO ya aplicadas por el motor del blog:
//  - metadata por artículo (title/description/canonical/OpenGraph)
//  - JSON-LD BlogPosting + BreadcrumbList (+ FAQPage si el artículo trae `faq`)
//  - enlaces internos a la landing y entre artículos
//  - sitemap que incluye /blog y cada artículo.

export const BLOG_BASE = 'https://pegazo.co/blog';

const DEFAULT_COVER = '/images/logo_pegazo.png';

export const POSTS = [
  {
    slug: 'software-pos-punto-de-venta-colombia',
    solutions: [
      'software-punto-de-venta',
      'software-de-inventario',
      'software-para-tiendas-y-minimercados',
    ],
    title:
      'Software POS en Colombia: cómo elegir el punto de venta para tu negocio',
    description:
      'Guía práctica para elegir un software POS (punto de venta) en Colombia: qué funciones te deben importar, errores comunes y cómo saber si de verdad te hará vender más y controlar tu plata.',
    keywords: [
      'software POS Colombia',
      'punto de venta',
      'sistema POS para negocio',
      'programa de ventas',
      'software de facturación Colombia',
    ],
    date: '2026-11-19',
    updated: '2026-11-19',
    readingMinutes: 7,
    cover: DEFAULT_COVER,
    excerpt:
      'Qué mirar al elegir un software POS en Colombia para no pagar de más ni quedarte corto: funciones clave, errores comunes y señales de que te hará vender mejor.',
    intro:
      'Un buen software POS (punto de venta) no es solo “la caja registradora del celular”. Es el centro desde donde vendes, controlas tu inventario, sabes cuánto te deben y entiendes qué tan bien va tu negocio. Elegir mal te cuesta tiempo, ventas y plata. En esta guía te explicamos, sin tecnicismos, qué mirar antes de decidir.',
    sections: [
      {
        h2: '¿Qué es realmente un software POS?',
        body: [
          'POS significa “punto de venta”. Es el programa con el que registras cada venta, cobras (efectivo, tarjeta, transferencia o fiado) y, al mismo tiempo, descuentas del inventario y guardas quién te compró. Un POS moderno vive en la nube: lo abres desde el computador, la tablet o el celular, sin instalar nada ni depender de un técnico.',
          'La diferencia entre uno bueno y uno malo no se nota el primer día; se nota al cierre de mes, cuando quieres saber cuánto vendiste, qué se está agotando y quién te quedó debiendo.',
        ],
      },
      {
        h2: 'Las 7 funciones que sí importan',
        body: [
          'No te dejes llevar por listas infinitas de “características”. Para la mayoría de negocios en Colombia, estas son las que mueven la aguja:',
        ],
        list: [
          'Ventas rápidas: cobrar en segundos, con efectivo, tarjeta, transferencia o fiado, y calcular el cambio.',
          'Inventario en tiempo real: que al vender se descuente solo, con alertas de productos por agotarse.',
          'Clientes y fiado: saber quién te debe, cuánto y desde cuándo, con recordatorios.',
          'Cierre de caja: cuadrar el efectivo del día sin cuentas a mano.',
          'Reportes claros: ventas del día, de la semana y qué producto deja más.',
          'Multi-sede: si tienes (o tendrás) más de un local, ver cada uno por separado y junto.',
          'Tienda online conectada: vender por internet sin volver a cargar el inventario.',
        ],
      },
      {
        h2: 'Errores comunes al elegir (y cómo evitarlos)',
        body: [
          'El primer error es elegir por precio sin mirar si de verdad lo vas a usar. Un sistema baratísimo que nadie en tu equipo entiende termina abandonado. El segundo es escoger algo pensado para una multinacional cuando tienes una tienda, un restaurante o una barbería: te sobran botones y te falta sencillez.',
          'El tercer error es no pensar en el fiado ni en la caja. En Colombia el fiado es realidad diaria, y si el sistema no lo controla bien, la plata “se pierde” en cuadernos. Y si la caja no cuadra sola, cada noche es un dolor de cabeza.',
        ],
      },
      {
        h2: '¿Sirve para mi tipo de negocio?',
        body: [
          'La respuesta depende de qué tan adaptable sea el software. Una tienda vende por unidad; una fruver o una carnicería venden por peso; una barbería cobra servicios y agenda citas; un restaurante maneja mesas y cocina. Un buen POS se adapta a cada uno con el vocabulario y las funciones correctas, en vez de obligarte a ti a adaptarte a él.',
          'Pegazo, por ejemplo, se configura según tu tipo de negocio: comercio, supermercado, droguería, ropa, calzado, restaurante, barbería, distribuidora y más. Cada uno ve solo lo que necesita.',
        ],
      },
      {
        h2: 'Checklist antes de decidir',
        body: ['Antes de pagar o migrar, confirma que el software:'],
        list: [
          '¿Lo puedes usar desde el celular sin instalar nada?',
          '¿Controla el fiado y te avisa de las cuotas?',
          '¿Cuadra la caja del día solo?',
          '¿Te muestra reportes sin que tengas que exportar a Excel?',
          '¿Crece contigo (más usuarios, más sedes, tienda online)?',
          '¿Tiene soporte real que te responde cuando lo necesitas?',
        ],
      },
    ],
    faq: [
      {
        q: '¿Necesito internet todo el tiempo para un software POS?',
        a: 'Para un POS en la nube como Pegazo necesitas conexión para registrar y sincronizar tus ventas. La ventaja es que tus datos están seguros y accesibles desde cualquier dispositivo, sin depender de un solo computador.',
      },
      {
        q: '¿Un software POS me sirve si vendo por peso (fruver, carnicería)?',
        a: 'Sí, siempre que se adapte a tu negocio. En Pegazo puedes vender por kilo, libra o arroba con decimales, además de por unidad.',
      },
      {
        q: '¿Puedo empezar con un local y luego crecer a varias sedes?',
        a: 'Sí. Lo ideal es elegir un sistema que maneje multi-sede desde el inicio, para que al abrir otro local veas cada uno por separado y todo junto, sin cambiar de herramienta.',
      },
    ],
  },

  {
    slug: 'controlar-fiado-cartera-tienda',
    solutions: [
      'crm-para-negocios',
      'software-para-tiendas-y-minimercados',
      'software-de-facturacion',
    ],
    title: 'Fiado y cartera: cómo controlarlos sin perder plata en tu tienda',
    description:
      'El fiado bien manejado fideliza; mal manejado te quiebra. Aprende a controlar la cartera de tu tienda o negocio en Colombia: registro, límites, recordatorios y cómo cobrar sin pelear.',
    keywords: [
      'control de fiado',
      'cartera',
      'software para fiado',
      'cobrar fiado',
      'cartera de clientes',
    ],
    date: '2026-11-19',
    updated: '2026-11-19',
    readingMinutes: 6,
    cover: DEFAULT_COVER,
    excerpt:
      'El fiado bien llevado fideliza; mal llevado te descapitaliza. Guía para registrar, poner límites, recordar y cobrar la cartera sin perder clientes ni plata.',
    intro:
      'En muchos negocios en Colombia el fiado es parte del día a día: le fías al cliente de confianza y vuelve. El problema no es fiar, es fiar sin control. Cuando la cartera vive en un cuaderno o en la memoria, la plata se diluye: no sabes quién debe, cuánto ni desde cuándo. Esta guía te muestra cómo tener el fiado bajo control sin volverte el malo de la película.',
    sections: [
      {
        h2: 'Por qué el fiado se vuelve un problema',
        body: [
          'El fiado se descontrola por tres razones: no queda registrado bien, no hay un límite y nadie hace seguimiento. El resultado es una cartera que crece, clientes que “se olvidan” y un capital de trabajo atrapado que no puedes usar para comprar mercancía.',
          'La buena noticia: con un proceso simple y la herramienta correcta, el fiado deja de ser un hueco y pasa a ser lo que debe ser: una forma de fidelizar al cliente bueno.',
        ],
      },
      {
        h2: 'Registra cada fiado en el momento',
        body: [
          'La regla de oro: ningún fiado sin registrar. Cada venta a crédito debe quedar asociada a un cliente, con el monto y la fecha. Si lo anotas “después”, no lo anotas. Un sistema de ventas que te deje marcar la venta como fiado en el mismo cobro elimina el cuaderno y los olvidos.',
        ],
      },
      {
        h2: 'Pon límites y plazos claros',
        body: [
          'No todos los clientes deben tener el mismo cupo. Define cuánto le fías a cada quién y en cuánto tiempo debe pagar. Cuando hay un plan de pagos (cuotas), el cliente sabe a qué atenerse y tú sabes cuándo esperar la plata.',
          'Un buen control de cartera te deja ver, en un vistazo, quién está al día, quién va a vencer y quién ya se pasó.',
        ],
      },
      {
        h2: 'Recordar sin pelear',
        body: [
          'La mayoría de la gente no paga tarde por mala fe, sino porque se le pasó. Un recordatorio amable y a tiempo —idealmente automático por WhatsApp o correo— recupera cartera sin dañar la relación. El truco es que el recordatorio salga solo, unos días antes del vencimiento y cuando ya se pasó, sin que tengas que estar pendiente.',
          'En Pegazo, por ejemplo, puedes activar recordatorios de crédito al cliente: el sistema avisa de la cuota próxima a vencer y le insiste si ya quedó vencida, sin que tú muevas un dedo.',
        ],
      },
      {
        h2: 'Mide tu cartera como un número del negocio',
        body: [
          'Tu cartera (lo que te deben) es tan importante como tus ventas. Revísala cada semana: cuánto te deben en total, cuánto está vencido y quiénes son los que más deben. Ese número te dice cuánta plata tienes “afuera” y te ayuda a decidir a quién seguir fiando y a quién no.',
        ],
      },
    ],
    faq: [
      {
        q: '¿Está mal fiar en mi negocio?',
        a: 'No. Fiar bien fideliza y aumenta ventas. El problema es fiar sin registro, sin límites y sin seguimiento. Con control, el fiado es una herramienta, no un hueco.',
      },
      {
        q: '¿Cómo cobro un fiado vencido sin perder al cliente?',
        a: 'Con recordatorios amables y automáticos antes y después del vencimiento. La mayoría paga apenas se le recuerda. Dejar que un sistema envíe el aviso por WhatsApp o correo evita la conversación incómoda.',
      },
      {
        q: '¿Qué pasa si llevo el fiado en un cuaderno?',
        a: 'Funciona hasta que crece: se pierden registros, no hay totales ni alertas y la plata se diluye. Pasar el fiado a un software de ventas con cartera te da control y recordatorios automáticos.',
      },
    ],
  },

  {
    slug: 'software-para-barberias-peluquerias',
    solutions: [
      'software-para-barberias-y-peluquerias',
      'crm-para-negocios',
      'software-para-odontologia-y-consultorios',
    ],
    title: 'Software para barberías y peluquerías: agenda, comisiones y caja',
    description:
      'Qué debe tener un software para barberías y peluquerías: agenda de citas, comisiones por barbero, control de caja, fidelización y página de reservas. Guía para elegir bien en Colombia.',
    keywords: [
      'software para barberías',
      'software para peluquerías',
      'agenda de citas barbería',
      'comisiones por barbero',
      'sistema para salones de belleza',
    ],
    date: '2026-11-19',
    updated: '2026-11-19',
    readingMinutes: 6,
    cover: DEFAULT_COVER,
    excerpt:
      'Agenda de citas, comisiones por barbero, caja que cuadra y página de reservas: lo que un software para barberías y peluquerías debe resolver de verdad.',
    intro:
      'Una barbería o peluquería no se maneja como una tienda: aquí lo que vendes es tiempo y servicio. Por eso el software que uses tiene que resolver cosas muy concretas: llenar la agenda, pagarle justo a cada barbero, cuadrar la caja y hacer que el cliente vuelva. Esto es lo que debes buscar.',
    sections: [
      {
        h2: 'Agenda y reservas: tu activo más valioso',
        body: [
          'Una silla vacía es plata que no vuelve. El software debe dejarte ver la agenda del día por profesional, agendar en segundos y, mejor aún, dar a tus clientes una página de reservas propia para que pidan cita solos, sin llamadas ni mensajes.',
          'Cuando el cliente reserva en línea y recibe recordatorio, bajan las inasistencias y se llena la agenda sin que tú estés detrás del teléfono.',
        ],
      },
      {
        h2: 'Comisiones por barbero, sin cuentas a mano',
        body: [
          'El pago por comisión es el estándar en barberías. Calcularlo a mano al final de la quincena es lento y da pie a discusiones. El sistema debe registrar quién atendió cada servicio y calcular la comisión solo, para que pagar sea abrir un reporte, no armar una hoja de cálculo.',
          'Esto también te da claridad: qué barbero produce más, qué servicios dejan mejor margen y cómo va cada uno.',
        ],
      },
      {
        h2: 'Caja que cuadra sola',
        body: [
          'Entre servicios, productos (ceras, shampoos) y propinas, la caja de una barbería se mueve todo el día. Un buen software te deja abrir y cerrar el día, y cuadra el efectivo contra lo vendido automáticamente, para que no te quedes cada noche buscando por qué no da.',
        ],
      },
      {
        h2: 'Fidelización: que el cliente vuelva',
        body: [
          'Conseguir un cliente nuevo cuesta; que vuelva, mucho menos. Programas de sellos o descuentos por visitas, y recordatorios automáticos, hacen que el cliente regrese sin que tengas que perseguirlo. En Pegazo puedes configurar fidelización por visitas con descuentos, incluida, sin apps extra.',
        ],
      },
      {
        h2: 'Que se adapte a la barbería (no al revés)',
        body: [
          'El detalle que marca la diferencia: que el sistema hable tu idioma. Que diga “barbero”, “cita”, “servicio”, que te deje cobrar productos y servicios juntos, y que los roles sean los de una barbería (administrador, recepcionista, barbero). Un software genérico te obliga a adaptarte; uno pensado para tu vertical te hace la vida fácil desde el primer día.',
        ],
      },
    ],
    faq: [
      {
        q: '¿El software me da una página para que los clientes reserven?',
        a: 'Los mejores sí. En Pegazo tu barbería tiene una página de reservas propia donde el cliente agenda su cita en línea y recibe recordatorio, lo que reduce las inasistencias.',
      },
      {
        q: '¿Cómo se calculan las comisiones de los barberos?',
        a: 'El sistema registra quién prestó cada servicio y calcula la comisión automáticamente. Al final del periodo abres un reporte por barbero, sin cuentas a mano.',
      },
      {
        q: '¿Sirve igual para una peluquería o un spa?',
        a: 'Sí. La lógica es la misma: agenda por profesional, servicios, comisiones, caja y fidelización. Solo cambia el vocabulario y los servicios, que se configuran según tu negocio.',
      },
    ],
  },

  {
    slug: 'software-contable-pymes-colombia',
    solutions: [
      'software-contable',
      'software-de-facturacion',
      'software-de-inventario',
    ],
    title: 'Software contable para pymes en Colombia: qué necesitas de verdad',
    description:
      'No necesitas un software contable complejo para controlar tu negocio. Aprende a llevar ingresos, gastos, utilidad y reportes de tu pyme en Colombia, y qué entregarle a tu contador.',
    keywords: [
      'software contable Colombia',
      'software contable pymes',
      'control de ingresos y gastos',
      'software administrativo negocio',
      'reportes de utilidad',
    ],
    date: '2026-11-19',
    updated: '2026-11-19',
    readingMinutes: 7,
    cover: DEFAULT_COVER,
    excerpt:
      'Ingresos, gastos, utilidad y reportes claros: lo que de verdad necesita una pyme para controlar su plata, sin volverse experta en contabilidad.',
    intro:
      'Cuando un dueño de negocio busca “software contable”, casi siempre quiere una cosa: saber si está ganando plata y tener todo ordenado para su contador. No necesita un sistema gigante lleno de cuentas que no entiende. En esta guía separamos lo que de verdad importa de lo que sobra, para una pyme en Colombia.',
    sections: [
      {
        h2: '¿Qué resuelve un “software contable” para una pyme?',
        body: [
          'La contabilidad formal (balances, declaraciones, NIIF) es trabajo de tu contador. Lo que tú necesitas día a día es distinto: registrar cada venta y cada gasto, saber cuánto te queda y tener los números listos cuando tu contador los pida.',
          'Por eso, más que un “software contable” pesado, la mayoría de pymes necesita una herramienta de gestión que capture el movimiento real del negocio y lo convierta en reportes claros.',
        ],
      },
      {
        h2: 'Lo que sí debe hacer',
        body: [
          'Antes de pagar por algo complejo, asegúrate de tener resuelto esto:',
        ],
        list: [
          'Ingresos automáticos: que cada venta quede registrada sin volver a digitarla.',
          'Gastos por categoría: arriendo, proveedores, nómina, servicios, para saber en qué se va la plata.',
          'Utilidad real: cuánto deja el negocio después de costos, no solo cuánto vendiste.',
          'Cierre de caja: cuadrar el efectivo del día y detectar diferencias.',
          'Reportes listos: ventas, gastos y utilidad por día, semana o mes.',
          'Información exportable: entregarle a tu contador datos ordenados, no cuadernos.',
        ],
      },
      {
        h2: 'El error de llevar la plata en cuadernos y Excel',
        body: [
          'El cuaderno y el Excel suelto fallan por lo mismo: dependen de que alguien anote todo, a tiempo y sin errores. Un día de descuido y ya no sabes cuánto vendiste ni a quién le fiaste. Cuando el negocio crece, ese desorden cuesta plata y noches de cuadre.',
          'Conectar las ventas con los gastos en un solo lugar elimina la doble digitación: lo que vendes ya queda contabilizado, y solo registras los gastos.',
        ],
      },
      {
        h2: 'Factura electrónica: lo que viene',
        body: [
          'La facturación electrónica ante la DIAN es cada vez más necesaria. En Pegazo estamos integrando la factura y la nómina electrónica directo ante la DIAN, sin costo por documento y con el certificado incluido. Mientras llega, ya facturas y gestionas tu negocio con normalidad.',
          'Si quieres ver cómo quedaría la facturación de tu negocio, revisa nuestra página de software de facturación.',
        ],
      },
      {
        h2: 'Cómo lo resuelve Pegazo',
        body: [
          'Pegazo registra cada venta, controla tus gastos, calcula la utilidad y te muestra reportes sin que tengas que exportar nada a Excel. Y como se adapta a tu tipo de negocio, solo ves lo que necesitas. Puedes profundizar en la página de software contable o verlo todo junto creando tu cuenta.',
        ],
      },
    ],
    faq: [
      {
        q: '¿Pegazo reemplaza a mi contador?',
        a: 'No. Pegazo te da el control diario de tu plata (ingresos, gastos, utilidad, caja y reportes) y le entrega a tu contador datos ordenados. El trabajo contable formal lo sigue haciendo tu contador, pero con mejor información.',
      },
      {
        q: '¿Necesito saber de contabilidad para usarlo?',
        a: 'No. La idea es justamente esa: registras ventas y gastos de forma sencilla y el sistema te muestra cuánto estás ganando, sin que tengas que entender de partidas ni cuentas contables.',
      },
      {
        q: '¿Puedo ver cuánto gana realmente mi negocio?',
        a: 'Sí. Al registrar ventas y gastos, Pegazo calcula tu utilidad y te muestra reportes por día, semana o mes, para que sepas qué productos y días dejan más.',
      },
    ],
  },

  {
    slug: 'como-llevar-las-cuentas-de-un-negocio-pequeno',
    solutions: [
      'llevar-las-cuentas-de-mi-negocio',
      'software-contable',
      'software-punto-de-venta',
    ],
    title: 'Cómo llevar las cuentas de un negocio pequeño (guía paso a paso)',
    description:
      'Aprende a llevar las cuentas de tu negocio sin ser contador: separa tu plata, registra ventas y gastos, controla el fiado, cuadra la caja y revisa cuánto te queda cada semana.',
    keywords: [
      'cómo llevar las cuentas de un negocio',
      'llevar las cuentas de mi negocio',
      'organizar las cuentas del negocio',
      'controlar ingresos y gastos',
      'cuánto gana mi negocio',
    ],
    date: '2026-12-21',
    updated: '2026-12-21',
    readingMinutes: 6,
    cover: DEFAULT_COVER,
    excerpt:
      'Seis pasos sencillos para tener las cuentas de tu negocio claras —sin ser contador y sin cuadernos— y por fin saber cuánto te queda de verdad.',
    intro:
      'Muchos dueños de negocio trabajan todo el día, venden bien… y aun así no saben cuánto les quedó al final del mes. Llevar las cuentas no es cosa solo de contadores: es un hábito sencillo que, bien hecho, te dice si de verdad estás ganando. Esta es una guía práctica, paso a paso, para llevar las cuentas de un negocio pequeño sin complicarte.',
    sections: [
      {
        h2: '1. Separa la plata del negocio de la tuya',
        body: [
          'El error más común es mezclar el dinero personal con el del negocio. Cuando sacas del cajón para el mercado o para un gasto de la casa, el negocio “parece” que vende menos y nunca sabes cuánto deja.',
          'Define un sueldo para ti y trátalo como un gasto más. Lo demás se queda en el negocio. Así puedes medir de verdad si el negocio se sostiene solo.',
        ],
      },
      {
        h2: '2. Anota TODO lo que entra y lo que sale',
        body: [
          'La regla de oro: si no se anota, no existe. Cada venta y cada gasto, por pequeño que sea, debe quedar registrado el mismo día. El día que empiezas a confiar en la memoria, pierdes el control.',
          'Lo ideal es que las ventas se registren solas al momento de cobrar, para que no tengas que volver a digitarlas y solo te preocupes por anotar los gastos.',
        ],
      },
      {
        h2: '3. Organiza los gastos por categoría',
        body: [
          'No es lo mismo gastar en mercancía que en arriendo o en servicios. Agrupar los gastos te muestra en qué se te va la plata y dónde puedes recortar.',
        ],
        list: [
          'Mercancía o insumos (lo que revendes o transformas).',
          'Arriendo y servicios (luz, agua, internet).',
          'Nómina y tu propio sueldo.',
          'Transporte y domicilios.',
          'Otros gastos (mantenimiento, publicidad, imprevistos).',
        ],
      },
      {
        h2: '4. Lleva el fiado aparte: quién te debe y desde cuándo',
        body: [
          'El fiado mal controlado es plata que crees tener y no tienes. Anota a quién le fiaste, cuánto, desde cuándo y qué ha abonado. Sin eso, el negocio vende pero no tiene efectivo.',
          'Ponerle recordatorios al cliente y revisar la cartera cada semana evita que esas deudas se vuelvan pérdidas.',
        ],
      },
      {
        h2: '5. Cuadra la caja cada día',
        body: [
          'Al cerrar, cuenta el efectivo y compáralo con lo que debería haber según las ventas y los gastos del día. Si no cuadra, lo detectas de una vez y no una semana después cuando ya no te acuerdas.',
          'Este pequeño hábito de 5 minutos es el que más orden le da a un negocio pequeño.',
        ],
      },
      {
        h2: '6. Revisa cuánto te queda, no solo cuánto vendiste',
        body: [
          'Vender mucho no es ganar mucho. La cuenta que importa es: ingresos menos gastos = utilidad. Revisa esa cifra cada semana y cada mes para saber si el negocio va bien o si algo se está comiendo tus ganancias.',
          'Cuando ves tu utilidad real, dejas de tomar decisiones por corazonada y empiezas a hacerlo con datos.',
        ],
      },
      {
        h2: 'Cómo te lo hace fácil Pegazo',
        body: [
          'Hacer todo esto a mano, en un cuaderno o en Excel, funciona hasta que un día de descuido lo desordena todo. Pegazo lo hace por ti: cada venta queda contabilizada al cobrar, registras los gastos por categoría, controlas el fiado con recordatorios, cuadras la caja y ves tu utilidad en reportes claros, desde el celular o el computador.',
          'Si quieres ver cómo quedarían las cuentas de tu negocio, entra a nuestra página sobre llevar las cuentas de tu negocio o crea tu cuenta y empieza hoy.',
        ],
      },
    ],
    faq: [
      {
        q: '¿Cada cuánto debo revisar las cuentas de mi negocio?',
        a: 'Registra ventas y gastos a diario y cuadra la caja cada noche. Revisa la utilidad (lo que te queda) una vez por semana y haz un repaso más completo cada mes.',
      },
      {
        q: '¿Sirve Excel para llevar las cuentas de un negocio pequeño?',
        a: 'Para empezar puede servir, pero depende de que alguien anote todo a tiempo y sin errores, y no conecta las ventas con los gastos ni el fiado. Una herramienta que registre las ventas solas te ahorra ese trabajo y evita descuadres.',
      },
      {
        q: '¿Necesito un contador si uso Pegazo?',
        a: 'Pegazo te da el control diario de tu plata (ingresos, gastos, utilidad, caja y fiado). El trabajo contable formal y las declaraciones las sigue haciendo tu contador, pero con datos ordenados en vez de cuadernos.',
      },
    ],
  },

  {
    slug: 'como-organizar-las-citas-de-tu-negocio',
    solutions: [
      'software-de-citas-y-agendamiento',
      'software-para-barberias-y-peluquerias',
      'crm-para-negocios',
    ],
    title: 'Cómo organizar las citas de tu negocio y reducir las inasistencias',
    description:
      'Guía práctica para organizar las citas de tu barbería, salón, spa o consultorio: centraliza la agenda, deja que tus clientes reserven solos y reduce las inasistencias con recordatorios.',
    keywords: [
      'cómo organizar las citas de mi negocio',
      'agenda de citas para barbería',
      'reservas online',
      'reducir inasistencias',
      'software de citas y agendamiento',
    ],
    date: '2026-12-21',
    updated: '2026-12-21',
    readingMinutes: 6,
    cover: DEFAULT_COVER,
    excerpt:
      'Centraliza la agenda, deja que tus clientes reserven solos y reduce las inasistencias: una guía sencilla para ordenar las citas de tu negocio de servicios.',
    intro:
      'Agendar citas por WhatsApp, por llamadas y en un cuaderno al mismo tiempo es la receta perfecta para cruces de horario, cupos perdidos y clientes que no llegan. Si tienes una barbería, salón, spa o consultorio, organizar bien las citas es tan importante como atender bien. Esta guía te muestra cómo hacerlo paso a paso.',
    sections: [
      {
        h2: '1. Centraliza todas las citas en un solo lugar',
        body: [
          'El primer paso es dejar de tener la agenda repartida entre chats, llamadas y papeles. Cuando todo vive en un solo calendario, ves de un vistazo qué horas están libres, cuáles ocupadas y quién atiende a quién, sin riesgo de agendar dos clientes a la misma hora.',
        ],
      },
      {
        h2: '2. Deja que tus clientes reserven solos',
        body: [
          'Responder cada mensaje para cuadrar una hora te quita tiempo y clientes (muchos no insisten si no contestas rápido). Una página de reservas con tu enlace y tu marca permite que el cliente elija servicio, profesional y hora disponible, él solo, a cualquier hora del día.',
          'Así recibes citas incluso cuando estás atendiendo o con el local cerrado.',
        ],
      },
      {
        h2: '3. Define horarios y la agenda de cada profesional',
        body: [
          'Cada barbero, estilista o profesional debe tener su propio horario y su agenda, para que las reservas se repartan bien y nadie quede sobrecargado. Y si tienes varias sedes, cada una con su horario.',
        ],
        list: [
          'Horario de atención por sede (y días especiales como festivos o vacaciones).',
          'Agenda independiente por profesional.',
          'Duración por servicio (no es lo mismo un corte que un tinte).',
          'Bloqueos para descansos o imprevistos.',
        ],
      },
      {
        h2: '4. Manda recordatorios para que no te fallen',
        body: [
          'La inasistencia es dinero perdido: ese cupo ya no se lo diste a nadie más. Un recordatorio automático por WhatsApp o correo, unas horas antes, baja muchísimo las ausencias y le da al cliente la opción de avisar si no puede.',
        ],
      },
      {
        h2: '5. Maneja cancelaciones y reprogramaciones sin perder el cupo',
        body: [
          'Cuando un cliente avisa que no puede, esa hora debería volver a quedar libre para otro. Tener las citas con estados (confirmada, cancelada, reprogramada) te deja reaccionar a tiempo y llenar el espacio en vez de dejarlo vacío.',
        ],
      },
      {
        h2: '6. Convierte la cita en venta y en cliente que vuelve',
        body: [
          'La cita no termina cuando atiendes: cuando queda registrada, se vuelve parte del historial del cliente y de tus reportes. Así sabes quién viene seguido, qué servicios se piden más y a quién invitar a volver.',
        ],
      },
      {
        h2: 'Cómo te lo hace fácil Pegazo',
        body: [
          'Pegazo te da la agenda centralizada, tu propia página de reservas online con tu marca, horarios por sede y por profesional, recordatorios automáticos y la cita conectada a tus ventas y a tus clientes. Todo en un solo lugar, sin cuadernos ni cruces.',
          'Mira cómo funciona en nuestra página de software de citas y agendamiento, o si tienes barbería o salón revisa la página de software para barberías y peluquerías. También puedes crear tu cuenta y empezar hoy.',
        ],
      },
    ],
    faq: [
      {
        q: '¿Cómo logro que mis clientes no falten a las citas?',
        a: 'Lo que más ayuda es enviar recordatorios automáticos por WhatsApp o correo unas horas antes, y permitir que el cliente confirme o reprograme fácil. Así reduces las inasistencias y recuperas los cupos que quedan libres.',
      },
      {
        q: '¿Puedo tener una agenda por cada profesional de mi negocio?',
        a: 'Sí. Cada barbero, estilista o profesional maneja su propia agenda y horario, y si tienes varias sedes cada una con el suyo, para que las reservas se repartan sin cruces.',
      },
      {
        q: '¿Mis clientes pueden agendar sin que yo les conteste?',
        a: 'Sí. Con una página de reservas online el cliente elige servicio, profesional y hora disponible por su cuenta, a cualquier hora, sin que tengas que estar respondiendo mensajes.',
      },
    ],
  },

  {
    slug: 'crm-para-pequenos-negocios',
    solutions: [
      'crm-para-negocios',
      'software-punto-de-venta',
      'software-para-barberias-y-peluquerias',
    ],
    title: 'CRM para pequeños negocios: para qué sirve y cómo empezar',
    description:
      'Un CRM no es solo para grandes empresas. Descubre cómo un CRM sencillo te ayuda a conocer a tus clientes, controlar el fiado y hacer que vuelvan, sin complicarte ni gastar de más.',
    keywords: [
      'CRM para pequeños negocios',
      'CRM para pymes',
      'software de clientes',
      'fidelización de clientes',
      'control de cartera',
    ],
    date: '2026-11-19',
    updated: '2026-11-19',
    readingMinutes: 6,
    cover: DEFAULT_COVER,
    excerpt:
      'Conocer a tus clientes, controlar el fiado y lograr que vuelvan: para eso sirve un CRM en un negocio pequeño, sin volverlo complicado.',
    intro:
      'Cuando oyes “CRM” piensas en una multinacional con mil vendedores. Pero el concepto es simple y sirve igual para una tienda, una barbería o una distribuidora: es el lugar donde guardas a tus clientes y gestionas la relación con ellos. Bien usado, un CRM hace que vendas más a quienes ya te compran.',
    sections: [
      {
        h2: '¿Qué es un CRM, en palabras simples?',
        body: [
          'CRM significa “gestión de la relación con el cliente”. En la práctica es una libreta inteligente: sabe quién te compra, qué compra, cuánto te debe y cuándo conviene volver a buscarlo.',
          'La diferencia con un cuaderno es que el CRM conecta esa información con tus ventas y tu fiado, y te ayuda a actuar: recordar una cuota, premiar a un cliente fiel o avisar de una promo.',
        ],
      },
      {
        h2: 'Por qué un negocio pequeño lo necesita',
        body: [
          'Conseguir un cliente nuevo cuesta varias veces más que venderle otra vez a uno que ya te conoce. Si no sabes quiénes son tus mejores clientes, estás dejando plata sobre la mesa.',
          'Además, en Colombia el fiado es parte del día a día. Sin un control, la cartera se desordena y la plata “se pierde” en cuadernos. Un CRM te dice exactamente quién te debe, cuánto y desde cuándo.',
        ],
      },
      {
        h2: 'Lo que debes buscar (y lo que no)',
        body: ['Para un negocio pequeño, un CRM útil tiene esto:'],
        list: [
          'Ficha de cliente simple: datos y compras, sin formularios eternos.',
          'Control de fiado: saldos, plazos y recordatorios de cuotas.',
          'Fidelización: sellos o premios para que vuelvan.',
          'WhatsApp a un clic: cobros, promos y recordatorios al chat.',
          'Integrado con las ventas: que no sea otro programa aparte.',
        ],
      },
      {
        h2: 'Cómo empezar sin complicarte',
        body: [
          'No necesitas migrar mil contactos el primer día. Empieza registrando a los clientes a quienes les fías y a los que más vuelven. Con eso ya controlas la cartera y puedes fidelizar.',
          'En Pegazo el CRM viene integrado con las ventas y el fiado: cada crédito queda asociado al cliente, con recordatorios, y puedes premiar a los frecuentes sin apps extra. Míralo en la página de CRM para negocios o creando tu cuenta.',
        ],
      },
    ],
    faq: [
      {
        q: '¿Un CRM sirve para un negocio pequeño?',
        a: 'Sí. No importa el tamaño: si tienes clientes que vuelven o a quienes les fías, un CRM te ayuda a conocerlos, controlar la cartera y lograr que compren más veces.',
      },
      {
        q: '¿El CRM me ayuda con el fiado?',
        a: 'Sí. En Pegazo cada crédito queda asociado al cliente, con su saldo y recordatorios de cuotas, para que la cartera no se te desordene.',
      },
      {
        q: '¿Tengo que pagar aparte por el CRM?',
        a: 'En Pegazo el CRM está integrado con las ventas y el fiado dentro del plan, no es un programa aparte que debas contratar por separado.',
      },
    ],
  },

  {
    slug: 'facturacion-electronica-dian-guia',
    solutions: [
      'software-de-facturacion',
      'software-contable',
      'software-punto-de-venta',
    ],
    title: 'Facturación electrónica DIAN: guía simple para tu negocio',
    description:
      'Qué es la facturación electrónica de la DIAN, para quién es obligatoria y cómo prepararte sin estrés. Guía clara para negocios y pymes en Colombia.',
    keywords: [
      'facturación electrónica DIAN',
      'factura electrónica Colombia',
      'obligados a facturar electrónicamente',
      'software de facturación DIAN',
      'cómo facturar electrónicamente',
    ],
    date: '2026-11-19',
    updated: '2026-11-19',
    readingMinutes: 7,
    cover: DEFAULT_COVER,
    excerpt:
      'Qué es la factura electrónica DIAN, quién debe emitirla y cómo prepararte sin complicarte, explicado para dueños de negocio.',
    intro:
      'La facturación electrónica dejó de ser cosa solo de grandes empresas. Cada vez más negocios en Colombia deben emitir factura electrónica ante la DIAN. La buena noticia: entenderla no es tan complicado como suena. Aquí te lo explicamos en simple, sin tecnicismos.',
    sections: [
      {
        h2: '¿Qué es la facturación electrónica?',
        body: [
          'Es una factura que, en vez de hacerse en papel o en un Word, se genera en un formato digital validado por la DIAN. Queda con un código único, se envía al cliente y la DIAN la reconoce como válida para efectos tributarios.',
          'Para ti, el cambio es que la factura ya no es un papel suelto: es un documento electrónico que se emite desde un software autorizado.',
        ],
      },
      {
        h2: '¿Quién está obligado?',
        body: [
          'La obligación de facturar electrónicamente se ha ido ampliando por etapas según el tipo de contribuyente y la actividad. Como las fechas y los grupos cambian, lo más seguro es confirmar tu caso en el portal de la DIAN o con tu contador.',
          'La recomendación práctica: si ya facturas o vas a crecer, prepárate desde ya. Llegar tarde a un requisito tributario siempre cuesta más que anticiparse.',
        ],
      },
      {
        h2: 'Cómo prepararte sin estrés',
        body: ['Estos pasos te dejan listo para dar el salto:'],
        list: [
          'Ten tus datos tributarios al día (RUT, responsabilidades).',
          'Ordena tu catálogo de productos y precios.',
          'Lleva tus ventas en un sistema, no en cuadernos: migrar es mucho más fácil así.',
          'Confirma con tu contador en qué grupo y fecha quedas obligado.',
          'Elige un software que vaya a emitir factura electrónica ante la DIAN.',
        ],
      },
      {
        h2: 'El rol de tu software',
        body: [
          'La factura electrónica se emite desde un software habilitado. Lo ideal es que sea el mismo donde ya vendes, para que facturar sea parte de la venta y no un trámite aparte en otra plataforma.',
          'En Pegazo estamos integrando la factura y la nómina electrónica directo ante la DIAN, sin costo por documento y con el certificado incluido: al vender podrás elegir tiquete o factura electrónica, generar notas crédito y enviarla por correo o WhatsApp con su QR. Mientras llega, ya facturas y gestionas todo tu negocio con normalidad.',
        ],
      },
      {
        h2: 'Mientras tanto, ordena tu facturación',
        body: [
          'No esperes a la obligación para poner orden. Si hoy facturas desde un sistema que descuenta inventario y guarda el historial, el día que debas emitir factura electrónica el cambio será mínimo. Puedes ver cómo funciona en la página de software de facturación.',
        ],
      },
    ],
    faq: [
      {
        q: '¿Pegazo ya emite factura electrónica DIAN?',
        a: 'Estamos integrando la factura y la nómina electrónica directo ante la DIAN, sin costo por documento y con el certificado incluido. Mientras tanto, facturas y gestionas tu negocio con normalidad desde la plataforma.',
      },
      {
        q: '¿Cómo sé si estoy obligado a facturar electrónicamente?',
        a: 'La obligación depende de tu tipo de contribuyente y actividad, y se ha ido aplicando por etapas. Lo más seguro es confirmar tu caso en el portal de la DIAN o con tu contador.',
      },
      {
        q: '¿Qué pasa si aún no estoy obligado?',
        a: 'Puedes ir ordenando tu facturación en un sistema desde ya. Así, cuando llegue la obligación, el paso a la factura electrónica será mínimo en vez de un cambio brusco.',
      },
    ],
  },

  {
    slug: 'software-para-inmobiliarias-gestion-inmuebles',
    solutions: ['software-para-inmobiliarias', 'crm-para-negocios'],
    title:
      'Software para inmobiliarias: cómo ordenar inmuebles, propietarios y prospectos',
    description:
      'Guía práctica para inmobiliarias y agentes de finca raíz: cómo llevar el catálogo de inmuebles, la información de cada propietario y un embudo de prospectos que convierta más visitas en cierres, sin cuadernos ni chats sueltos.',
    keywords: [
      'software para inmobiliarias',
      'CRM inmobiliario',
      'gestión de inmuebles',
      'embudo de prospectos inmobiliarios',
      'software de finca raíz Colombia',
    ],
    date: '2026-12-15',
    updated: '2026-12-15',
    readingMinutes: 6,
    cover: DEFAULT_COVER,
    excerpt:
      'En una inmobiliaria se pierde plata cuando un inmueble no aparece, un propietario queda mal informado o un interesado se enfría. Así se ordena todo en un solo lugar.',
    intro:
      'El negocio inmobiliario no se cae por falta de inmuebles: se cae por desorden. Un apartamento que nadie encuentra, un propietario al que no le dan razón, un interesado que preguntó el martes y nadie volvió a llamar. En esta guía te mostramos cómo ordenar los tres pilares de una inmobiliaria —inmuebles, propietarios y prospectos— para que ningún negocio se enfríe por descuido.',
    sections: [
      {
        h2: 'El catálogo de inmuebles: tu vitrina real',
        body: [
          'Lo primero es tener cada propiedad bien cargada: fotos, ubicación, área, habitaciones, baños, estrato y el precio de venta o el canon de arriendo. Cuando el catálogo está completo, respondes en segundos “¿qué tienes en este sector por este presupuesto?” en vez de buscar en carpetas o en el chat.',
          'Igual de importante es el estado de cada inmueble: disponible, reservado, arrendado o vendido. Un catálogo que no marca estados termina mostrando a un cliente algo que ya se arrendó, y eso quema tiempo y credibilidad.',
        ],
      },
      {
        h2: 'Los propietarios: la relación que sostiene el negocio',
        body: [
          'Detrás de cada inmueble hay un dueño que te lo confió. Tener su ficha —datos de contacto y los inmuebles que maneja contigo— te permite darle razón cuando llama y actuar rápido cuando aparece una oferta. Un propietario bien atendido te deja más inmuebles y te recomienda; uno que nunca sabe nada se los lleva a otra inmobiliaria.',
        ],
      },
      {
        h2: 'El embudo de prospectos: donde se gana o se pierde',
        body: [
          'Aquí está el corazón del negocio. Cada interesado debe avanzar por etapas claras: nuevo, contactado, visita, oferta y cierre. Ver en qué etapa va cada prospecto te dice dónde poner la energía hoy y qué negocios están por caer.',
          'Y lo que marca la diferencia: guardar el presupuesto, la zona y el tipo de inmueble que busca cada persona, con la próxima acción agendada. Así, cuando entra un inmueble nuevo, sabes exactamente a quién llamar, y ningún prospecto se enfría porque “se me pasó”.',
        ],
        list: [
          'Nuevo: entró un interesado, aún sin contactar.',
          'Contactado: ya hablaste y sabes qué busca.',
          'Visita: agendada o realizada.',
          'Oferta: hay una propuesta sobre la mesa.',
          'Cierre: negocio cerrado (o perdido, para aprender por qué).',
        ],
      },
      {
        h2: '¿Y los contratos y el recaudo del canon?',
        body: [
          'Son el paso siguiente. Primero conviene ordenar el día a día —inmuebles, propietarios y prospectos—, porque ahí es donde la mayoría de inmobiliarias pierde negocios. Con esa base sólida, sumar contratos y recaudo encima es natural. En Pegazo, la inmobiliaria arranca por el catálogo y el embudo, y el recaudo llega como una fase posterior.',
        ],
      },
    ],
    faq: [
      {
        q: '¿Sirve si manejo inmuebles en venta y en arriendo al mismo tiempo?',
        a: 'Sí. Cada inmueble indica si es para venta, arriendo o ambas, con su precio o canon y su estado actual (disponible, reservado, arrendado o vendido).',
      },
      {
        q: '¿Cómo evito que se me enfríen los interesados?',
        a: 'Con un embudo por etapas y la próxima acción agendada para cada prospecto. Guardas su presupuesto y la zona que busca, así sabes a quién llamar apenas entra un inmueble que le sirva.',
      },
      {
        q: '¿Puedo tener varios asesores?',
        a: 'Sí. Asignas inmuebles y prospectos a cada asesor y mides quién está cerrando, sin que se pisen la información.',
      },
    ],
  },

  {
    slug: 'software-para-tienda-de-accesorios-coleccionables',
    solutions: [
      'software-para-tiendas-de-accesorios',
      'software-de-inventario',
    ],
    title:
      'Software para tiendas de accesorios: controla variantes, marcas y fiado',
    description:
      'Peluches, figuras de anime, llaveros, vasos coleccionables: mucho surtido y muchas variantes. Así ordenas el inventario, cobras rápido y sabes qué se vende de verdad en tu tienda de accesorios.',
    keywords: [
      'software para tienda de accesorios',
      'POS para coleccionables',
      'inventario de peluches y figuras',
      'software para tienda de anime',
      'control de variantes por color',
    ],
    date: '2026-12-15',
    updated: '2026-12-15',
    readingMinutes: 5,
    cover: DEFAULT_COVER,
    excerpt:
      'En una tienda de accesorios el problema no es vender, es saber qué tienes, qué se mueve y qué se quedó quieto llenándote la vitrina de plata muerta.',
    intro:
      'Una tienda de accesorios y coleccionables vive de la variedad: peluches, figuras de anime, llaveros, vasos con forma, slime antiestrés. Suena divertido hasta que llega el momento de saber cuánto tienes, qué se vende y qué compraste hace meses y sigue ahí. Un buen sistema te ordena ese caos para que compres mejor y no entierres la plata en vitrina.',
    sections: [
      {
        h2: 'El reto: muchas referencias y muchas variantes',
        body: [
          'El mismo peluche viene en tres colores; la misma figura, en dos tamaños. Si manejas todo como “un solo producto”, nunca sabes cuál color se agotó ni cuál diseño nadie compra. Controlar por variante —color, modelo, diseño— es lo que te deja ver la realidad de tu inventario.',
          'Con variantes bien cargadas, el sistema te avisa cuándo se está acabando lo que sí se vende y te muestra lo que lleva meses quieto, para que no lo vuelvas a pedir.',
        ],
      },
      {
        h2: 'Cobrar rápido y cuadrar la caja',
        body: [
          'En mostrador la venta tiene que ser ágil: efectivo, tarjeta, transferencia o fiado, con el cambio calculado solo. Y al cierre, la caja debe cuadrar sin sacar cuentas en papel. Eso es lo que te deja atender la fila del sábado sin estrés y cerrar tranquilo en la noche.',
        ],
      },
      {
        h2: 'Fiado, cambios y lo que deja más',
        body: [
          'El fiado también aparece en este tipo de tiendas, sobre todo con clientes frecuentes. Registrar quién te debe y desde cuándo evita que esa plata se pierda en la memoria. Y para los cambios —muy comunes en regalos y coleccionables— manejar la devolución sin descuadrar el inventario te ahorra dolores de cabeza.',
          'Al final, lo que de verdad hace crecer el negocio es saber qué marca o línea deja más, para darle vitrina a lo que vende y no a lo que solo ocupa espacio.',
        ],
      },
    ],
    faq: [
      {
        q: '¿Puedo controlar el mismo producto en varios colores?',
        a: 'Sí. Cada referencia maneja sus variantes (por ejemplo color, modelo o diseño), y cada una lleva su propio stock y alertas de agotado.',
      },
      {
        q: '¿Me sirve si vendo fiado a clientes frecuentes?',
        a: 'Sí. Registras la venta a crédito asociada al cliente, con recordatorios de las cuotas, para que el fiado no se te convierta en plata perdida.',
      },
      {
        q: '¿Puedo vender también por internet?',
        a: 'Sí. Puedes tener una tienda online conectada al mismo inventario, así cargas los productos una sola vez y el stock se descuenta parejo.',
      },
    ],
  },
  {
    slug: 'software-para-restaurantes-y-bares-colombia',
    solutions: [
      'software-para-restaurantes-y-bares',
      'software-punto-de-venta',
      'software-de-inventario',
    ],
    title: 'Software para restaurantes y bares: pedidos, cocina y caja',
    description:
      'Guia para elegir software para restaurantes y bares en Colombia: pedidos por mesa, comanda a cocina, control de insumos, propinas y cierre de caja por turno.',
    keywords: [
      'software para restaurantes',
      'software para bares',
      'POS para restaurante Colombia',
      'comanda digital restaurante',
      'sistema para restaurante',
    ],
    date: '2026-12-17',
    updated: '2026-12-17',
    readingMinutes: 7,
    cover: '/images/logo_pegazo.png',
    excerpt:
      'En un restaurante o bar la plata se escapa entre mesas mal cobradas, insumos sin control y propinas que nadie cuadra. Asi eliges el software que de verdad ordena el servicio.',
    intro:
      'En un restaurante o un bar lo que vendes no es solo comida: es servicio, y el servicio se mide en minutos. Una mesa que espera la cuenta, un plato que sale mal porque la cocina no entendio el pedido, una botella que se gasto y nadie registro: cada detalle suma o resta plata al final de la noche. Un buen software para restaurantes no te llena de botones; te ordena el flujo desde que el cliente se sienta hasta que cierras la caja del turno. En esta guia te mostramos, sin tecnicismos, que debe resolver de verdad.',
    sections: [
      {
        h2: 'Pedidos por mesa: el corazon del servicio',
        body: [
          'Todo empieza en la mesa. El mesero debe poder abrir una cuenta, ir sumando platos y bebidas a medida que el cliente pide, y cerrarla al cobrar, sin anotar nada en papelitos que se pierden. Cuando el pedido se toma desde el celular o la tablet en la mesa, se acaban los viajes a la cocina para "dictar" la orden y se acaban los errores de "yo no pedi esto".',
          'En un bar la cosa es mas movida todavia: varias rondas, gente que llega y se va de la misma mesa, cuentas que hay que dividir. El sistema tiene que dejarte separar la cuenta entre comensales sin sacar calculadora, porque esa es la hora en la que se cometen los errores que te comen la utilidad.',
        ],
      },
      {
        h2: 'La comanda llega clara a la cocina',
        body: [
          'El clasico problema del restaurante es la cocina que prepara mal porque el papel estaba borroso o se traspapelo. Con una comanda digital, lo que el mesero toma en la mesa aparece de una vez en la cocina, ordenado y legible, con las notas del cliente ("sin cebolla", "termino medio").',
          'Esto no solo evita devoluciones; acelera el servicio. La cocina ve la fila de pedidos en orden, sabe que va primero y nada se queda olvidado en una esquina. En la hora pico, esa claridad es la diferencia entre rotar las mesas o perder clientes que se cansaron de esperar.',
        ],
      },
      {
        h2: 'Insumos bajo control: tu utilidad real',
        body: [
          'Aqui esta la plata que casi nadie mira. Cada plato tiene una receta: tantos gramos de carne, tanto de arroz, tanta salsa. Si el sistema descuenta los insumos del inventario cada vez que vendes un plato, sabes cuanto te queda de cada ingrediente y cuanto te cuesta realmente cada plato.',
          'Sin ese control, la merma se vuelve invisible: se dano producto, se sirvio de mas, se regalo sin registrar. En el bar pasa igual con el licor, que es donde mas se fuga la plata. Controlar el insumo por receta te dice que plato o que trago deja margen y cual estas vendiendo casi a perdida.',
        ],
        list: [
          'Receta por plato: que ingredientes y en que cantidad lleva cada uno.',
          'Descuento automatico del inventario al vender.',
          'Alertas cuando un insumo clave esta por agotarse.',
          'Costo real por plato para fijar bien los precios.',
          'Control del licor y las bebidas, donde mas se fuga la plata.',
        ],
      },
      {
        h2: 'Propinas y cierre de caja por turno',
        body: [
          'En un restaurante la caja no cierra una vez al dia: cierra por turno. El del almuerzo entrega, llega el de la noche, y cada quien debe responder por lo que entro. Un software que maneje apertura y cierre por turno te deja saber cuanto efectivo recibio cada jornada y cuadrarlo contra lo vendido sin discusiones.',
          'Las propinas merecen capitulo aparte. Si se reparten a mano y de memoria, siempre hay roces. Cuando el sistema registra la propina en cada cuenta y la separa del venta, repartir es abrir un reporte, no pelear. El equipo confia y tu cierras tranquilo.',
        ],
      },
      {
        h2: 'Que se adapte a tu restaurante, no al reves',
        body: [
          'El detalle final: que el software hable tu idioma. Que diga "mesa", "comanda", "carta", "insumo", y no terminos de una tienda de ropa. Que te deje armar combos y adiciones, manejar domicilios cuando toque y compartir tu carta con un enlace para que el cliente vea precios y pida.',
          'Pegazo se configura segun tu tipo de negocio: cuando eliges restaurante o bar, ves solo lo que ese negocio necesita, con el vocabulario correcto. Puedes verlo en la pagina de software para restaurantes y bares o creando tu cuenta para probarlo con tu propia carta.',
        ],
      },
    ],
    faq: [
      {
        q: 'Puedo dividir la cuenta de una mesa entre varios clientes?',
        a: 'Si. Abres una sola cuenta por mesa y al cobrar la separas entre los comensales, sin sacar cuentas a mano. Es clave en bares y en mesas grandes de fin de semana.',
      },
      {
        q: 'El software descuenta los insumos de cada plato?',
        a: 'Si. Con la receta cargada, al vender un plato se descuentan sus ingredientes del inventario. Asi sabes que reponer y cuanto te cuesta realmente cada plato.',
      },
      {
        q: 'Sirve para manejar turnos de almuerzo y noche por separado?',
        a: 'Si. Pegazo maneja apertura y cierre de caja por turno, con las propinas registradas aparte, para que cada jornada responda por su efectivo y el cuadre sea sin discusiones.',
      },
    ],
  },
  {
    slug: 'software-para-pizzerias',
    solutions: [
      'software-para-pizzerias',
      'software-punto-de-venta',
      'software-de-inventario',
    ],
    title: 'Software para pizzerias: domicilios, comandas y adiciones',
    description:
      'Software para pizzerias en Colombia: menu con tamanos y adiciones, domicilios ordenados, comanda a cocina, control de insumos por receta y caja de la hora pico.',
    keywords: [
      'software para pizzerias',
      'POS para pizzeria',
      'sistema de domicilios para pizzeria',
      'comanda de cocina pizzeria',
      'programa para pizzeria Colombia',
    ],
    date: '2026-12-17',
    updated: '2026-12-17',
    readingMinutes: 6,
    cover: '/images/logo_pegazo.png',
    excerpt:
      'Una pizzeria se cae en la hora pico: domicilios que se cruzan, adiciones que la cocina no vio y una caja que no cuadra. Asi eliges el software que sostiene el viernes en la noche.',
    intro:
      'La pizzeria es un negocio de hora pico. De lunes a jueves todo fluye, pero el viernes y el sabado en la noche se juntan las mesas, los domicilios y los pedidos por telefono, todos al tiempo. Ahi es donde un pedido mal tomado o un domicilio que se perdio te cuesta plata y clientes. El software correcto no es un lujo: es lo que te deja atender el doble sin que la cocina colapse ni la caja se descuadre. Esto es lo que debe resolver una pizzeria en Colombia.',
    sections: [
      {
        h2: 'Menu con tamanos, mitades y adiciones',
        body: [
          'La pizza no es un producto, son mil combinaciones. Personal, mediana o familiar; mitad hawaiana y mitad pollo; extra queso, borde relleno, adicion de peperoni. Si tu sistema no maneja tamanos, mitades y adiciones con su precio, el cajero termina improvisando y cobrando mal.',
          'Un menu bien armado hace que tomar el pedido sea cuestion de toques: eliges el tamano, marcas las adiciones y el precio se arma solo. Menos errores de cobro, menos discusiones con el cliente y una fila que avanza.',
        ],
      },
      {
        h2: 'Domicilios ordenados, no un reguero de papelitos',
        body: [
          'Buena parte de la venta de una pizzeria es a domicilio, y ahi es donde mas se enreda todo. Cada pedido necesita su direccion, su telefono, su forma de pago y a que domiciliario salio. Cuando eso vive en papelitos pegados en la pared, se pierden pedidos, se mandan a la direccion equivocada y nadie sabe cuanto cobro cada domiciliario.',
          'Un software que gestione el domicilio con sus datos y su cobro te deja ver que pedidos estan en cocina, cuales salieron y cuales ya se pagaron. Al cierre sabes exactamente cuanto entro por domicilios y cuanto trae de vuelta cada domiciliario.',
        ],
      },
      {
        h2: 'La comanda a cocina: que el horno no pare',
        body: [
          'En una pizzeria la cocina es el cuello de botella. Si los pedidos llegan desordenados o incompletos, el horno se congestiona y los tiempos se disparan. Con la comanda digital, cada pedido llega claro a la cocina en el orden en que entro, con las mitades y adiciones bien especificadas.',
          'El cocinero ve la fila real de pizzas por hacer y nada se queda olvidado. Eso baja los tiempos de entrega, que en domicilios es justo lo que define si el cliente vuelve a pedir o se va a la competencia.',
        ],
      },
      {
        h2: 'Insumos por receta: cuida la masa y el queso',
        body: [
          'El queso y la masa son el grueso de tu costo, y los que mas se fugan si no los controlas. Cuando el sistema descuenta los insumos por receta cada vez que vendes una pizza, sabes cuanta harina y cuanto queso llevas gastado y cuando toca pedir, antes de quedarte sin nada un sabado en la noche.',
          'Ese control tambien te dice la verdad de tus precios: cuanto te cuesta cada tamano y cada adicion, para que no estes vendiendo la familiar casi al costo por no haber sacado bien las cuentas.',
        ],
        list: [
          'Receta por pizza y por tamano: masa, salsa, queso e ingredientes.',
          'Descuento del inventario al vender cada pizza o adicion.',
          'Alerta de insumo clave por agotarse antes del fin de semana.',
          'Costo real por tamano para fijar precios con margen.',
        ],
      },
      {
        h2: 'Caja que cuadra despues de la hora pico',
        body: [
          'Al final de una noche movida, lo ultimo que quieres es sentarte a cuadrar a mano entre mesas, domicilios y pedidos para llevar. Un buen software cierra la caja cruzando todo lo vendido contra el efectivo, las transferencias y las tarjetas, y te muestra cuanto entro por cada canal.',
          'Pegazo se configura como pizzeria y te deja el menu con adiciones, los domicilios, la comanda y el cierre en una sola plataforma, con el vocabulario de tu negocio. Puedes verlo en la pagina de software para pizzerias o creando tu cuenta para cargar tu propia carta.',
        ],
      },
    ],
    faq: [
      {
        q: 'Puedo manejar pizzas con mitades y adiciones distintas?',
        a: 'Si. El menu admite tamanos, mitades e ingredientes extra con su precio, asi el cobro se arma solo y no hay errores en la caja ni discusiones con el cliente.',
      },
      {
        q: 'Como controlo los domicilios para que no se pierdan?',
        a: 'Cada domicilio queda con su direccion, telefono, forma de pago y domiciliario. Ves cuales estan en cocina, cuales salieron y cuales ya se pagaron, y al cierre cuadras todo.',
      },
      {
        q: 'El software me dice cuanto me cuesta cada pizza?',
        a: 'Si. Con la receta cargada por tamano, al vender se descuentan los insumos y el sistema conoce el costo real, para que fijes precios con margen y no vendas al costo.',
      },
    ],
  },
  {
    slug: 'software-para-comidas-rapidas',
    solutions: [
      'software-para-comidas-rapidas',
      'software-punto-de-venta',
      'software-de-inventario',
    ],
    title: 'Software para comidas rapidas: rapidez en la hora pico',
    description:
      'Software para comidas rapidas en Colombia: pedidos agiles, combos, domicilios, comanda a cocina y cobro sin filas para hamburguesas, perros, asaderos y mas.',
    keywords: [
      'software para comidas rapidas',
      'POS para comidas rapidas',
      'sistema para asadero',
      'programa para hamburgueseria',
      'software de domicilios comida rapida',
    ],
    date: '2026-12-17',
    updated: '2026-12-17',
    readingMinutes: 6,
    cover: '/images/logo_pegazo.png',
    excerpt:
      'En comidas rapidas cada minuto de fila es una venta que se va. Asi eliges el software que toma el pedido, lo manda a cocina y cobra sin frenar la hora pico.',
    intro:
      'Hamburguesas, perros calientes, salchipapas, pollo asado: el negocio de comidas rapidas vive de la velocidad. El cliente quiere su pedido ya, y si la fila no avanza, se va al local de al lado. El cuello de botella casi nunca es la comida: es el pedido mal tomado, el combo que se cobro incompleto o el domicilio que se perdio. Un software hecho para comidas rapidas ataca justo eso: tomar, mandar a cocina y cobrar en segundos, sin perder ventas en el momento en que mas gente llega.',
    sections: [
      {
        h2: 'Tomar y cobrar el pedido en segundos',
        body: [
          'En comidas rapidas el pedido tiene que entrar de un toque. Nada de buscar el producto en una lista eterna: una pantalla con tus productos mas vendidos a la mano, para que el cajero marque la hamburguesa, el adicional de queso y la gaseosa, y cobre, sin que la fila crezca.',
          'El cobro tiene que ser igual de agil: efectivo con el cambio calculado solo, transferencia o tarjeta, sin demoras. Cada segundo que ahorras por pedido se multiplica en la hora pico y es, literalmente, mas platos vendidos en el mismo tiempo.',
        ],
      },
      {
        h2: 'Combos: vender mas en menos tiempo',
        body: [
          'El combo es tu mejor amigo: sube el ticket promedio y acelera la toma del pedido. En vez de marcar hamburguesa, papas y gaseosa por separado, marcas el combo y listo. El sistema debe dejarte armar combos y paquetes con su precio, e incluso sugerir el adicional ("agranda las papas").',
          'Bien armados, los combos no solo venden mas: estandarizan la cocina, porque el combo siempre lleva lo mismo y el cocinero no tiene que adivinar. Menos variabilidad, menos errores, mas velocidad.',
        ],
      },
      {
        h2: 'La comanda llega a la plancha sin errores',
        body: [
          'Cuando hay diez pedidos seguidos, la memoria no da. Si el pedido llega a la cocina gritado o en un papel, algo se va a olvidar. Con la comanda digital, lo que se marca en la caja aparece en la cocina ordenado, con las notas ("sin tomate", "bien asado"), y el cocinero avanza en el orden correcto.',
          'Eso evita el plato devuelto, que en comidas rapidas es doble perdida: pierdes el insumo y pierdes el tiempo de rehacerlo justo cuando mas apretado estas.',
        ],
      },
      {
        h2: 'Domicilios que no se enredan',
        body: [
          'Hoy buena parte de la venta entra por domicilio, propio o por apps. Cada pedido necesita su direccion, telefono, forma de pago y a que domiciliario salio. Llevar eso ordenado te evita el pedido perdido y te deja saber al cierre cuanto entro por domicilios y cuanto trae cada domiciliario.',
        ],
        list: [
          'Datos del pedido: direccion, telefono y forma de pago.',
          'Estado del pedido: en cocina, despachado, entregado.',
          'Control de cuanto recauda y entrega cada domiciliario.',
          'Cobro por efectivo, transferencia o tarjeta a la entrega.',
        ],
      },
      {
        h2: 'Insumos frescos y caja al cierre',
        body: [
          'En comidas rapidas los insumos son perecederos: carne, pan, verduras. Controlar cuanto gastas y cuanto te queda evita quedarte sin pan un viernes y evita botar producto danado. El sistema debe descontar los insumos al vender para que sepas que reponer cada dia.',
          'Y al cerrar, la caja debe cuadrar sola entre el local y los domicilios. Pegazo se configura como comidas rapidas y te deja los pedidos agiles, los combos, la comanda y los domicilios en una sola plataforma. Puedes verlo en la pagina de software para comidas rapidas o creando tu cuenta.',
        ],
      },
    ],
    faq: [
      {
        q: 'Sirve para un asadero, una hamburgueseria o un carrito de perros?',
        a: 'Si. La logica es la misma para cualquier comida rapida: pedidos agiles, combos, comanda a cocina y domicilios. Solo cambian los productos, que configuras segun tu negocio.',
      },
      {
        q: 'Puedo manejar combos y adiciones?',
        a: 'Si. Armas combos con su precio para subir el ticket y acelerar la toma del pedido, y agregas adiciones como extra queso o papas sin enredar el cobro.',
      },
      {
        q: 'Como controlo los domicilios y cada domiciliario?',
        a: 'Cada pedido a domicilio queda con sus datos, su estado y su cobro. Al cierre sabes cuanto entro por domicilios y cuanto recauda y entrega cada domiciliario.',
      },
    ],
  },
  {
    slug: 'software-para-cafeterias',
    solutions: [
      'software-para-cafeterias',
      'software-punto-de-venta',
      'software-de-inventario',
    ],
    title: 'Software para cafeterias: carta, mesas y caja que cuadra',
    description:
      'Software para cafeterias en Colombia: carta por categorias, manejo de mesas, venta rapida, control de insumos perecederos y cierre de caja. Menu con enlace.',
    keywords: [
      'software para cafeterias',
      'POS para cafeteria',
      'carta digital para cafeteria',
      'sistema para cafe',
      'programa para cafeteria Colombia',
    ],
    date: '2026-12-17',
    updated: '2026-12-17',
    readingMinutes: 6,
    cover: '/images/logo_pegazo.png',
    excerpt:
      'En una cafeteria el cliente quiere agilidad y la leche se vence rapido. Asi eliges el software que mueve la fila de la manana y cuida los insumos que se dananan.',
    intro:
      'Una cafeteria tiene dos momentos que definen el dia: la fila de la manana, cuando todos quieren su cafe de afan antes de entrar a trabajar, y la tarde tranquila de quien se sienta un rato. El software que uses tiene que servir para los dos: cobrar en segundos para llevar y manejar las mesas de quien se queda. Y hay un reto silencioso: la leche, la crema y la reposteria se vencen, y ahi se va plata si no controlas los insumos. Esto es lo que debe resolver una cafeteria.',
    sections: [
      {
        h2: 'Una carta por categorias que vende rapido',
        body: [
          'En la hora pico de la manana no hay tiempo de buscar. La carta tiene que estar ordenada por categorias (bebidas calientes, frias, pasteleria, desayunos) para que el cajero marque el capuchino y el croissant en dos toques y cobre. Una carta desordenada es una fila que no avanza.',
          'Ordenar la carta tambien te ayuda a vender mas: pones a la vista los combos (cafe mas pastel) y los extras (leche de almendras, shot adicional), que suben el ticket sin alargar la atencion.',
        ],
      },
      {
        h2: 'Mesas y para llevar, en el mismo sistema',
        body: [
          'La cafeteria mezcla dos formas de vender: el que pide para llevar y se va, y el que se sienta a trabajar o a charlar y va pidiendo. El software debe manejar las dos sin estorbar: venta rapida en la caja para el de afan, y cuenta por mesa para el que se queda, que le vas sumando y cierras al final.',
          'Asi no se te cruzan los pedidos ni cobras de menos a quien lleva dos horas pidiendo. Cada mesa tiene su cuenta clara y el cliente para llevar no tiene que esperar a que termines con otra mesa.',
        ],
      },
      {
        h2: 'Insumos perecederos: donde se fuga la plata',
        body: [
          'Este es el dolor callado de las cafeterias. La leche, la crema de leche, la pulpa de fruta y la reposteria tienen fecha: lo que no vendes a tiempo se bota. Si el sistema descuenta los insumos al vender y te muestra cuanto consumes, compras lo justo y dejas de botar producto.',
          'Ese control te da algo mas: saber que bebida deja mas margen. A veces el frappe que parece caro apenas deja utilidad por la cantidad de insumos, mientras el tinto campesino, barato, deja mucho. Verlo en numeros cambia como armas tu carta.',
        ],
        list: [
          'Receta por bebida: leche, cafe, jarabes y toppings.',
          'Descuento del inventario al vender cada producto.',
          'Alertas de insumo perecedero por agotarse o por vencer.',
          'Margen real por bebida para saber que te conviene impulsar.',
        ],
      },
      {
        h2: 'Menu digital con un enlace',
        body: [
          'Cada vez mas clientes quieren ver la carta antes de pedir, y muchas cafeterias ya reciben pedidos por WhatsApp o a domicilio. Tener un menu digital que compartes con un solo enlace te ahorra el "cuanto vale" repetido y le deja al cliente los precios y fotos a la mano.',
          'Ese mismo menu sirve para redes y para el codigo QR en la mesa, asi el cliente mira mientras tu atiendes a otro. Es una herramienta de venta que no te cuesta trabajo extra una vez la tienes cargada.',
        ],
      },
      {
        h2: 'Caja que cuadra y clientes que vuelven',
        body: [
          'Al cierre, la caja debe cuadrar cruzando lo vendido contra efectivo, transferencias y tarjetas, sin cuentas a mano. Y como en una cafeteria el cliente frecuente es oro, poder reconocerlo y premiar su fidelidad hace que el del cafe de la manana vuelva cada dia.',
          'Pegazo se configura como cafeteria y te deja la carta por categorias, las mesas, el control de insumos y el menu digital en una sola plataforma, con el vocabulario de tu negocio. Puedes verlo en la pagina de software para cafeterias o creando tu cuenta.',
        ],
      },
    ],
    faq: [
      {
        q: 'Puedo manejar mesas y venta para llevar al mismo tiempo?',
        a: 'Si. Cobras en segundos al cliente de afan y abres cuenta por mesa para el que se queda, sin que se crucen los pedidos ni cobres de menos a quien lleva rato pidiendo.',
      },
      {
        q: 'El software controla insumos que se vencen como la leche?',
        a: 'Si. Con la receta cargada, al vender se descuentan los insumos y recibes alertas de lo que se agota o se va a vencer, para comprar lo justo y dejar de botar producto.',
      },
      {
        q: 'Tengo una carta digital para compartir con mis clientes?',
        a: 'Si. Compartes tu menu con un enlace, ideal para WhatsApp, redes y el codigo QR en la mesa, con precios a la vista para que el cliente pida mas rapido.',
      },
    ],
  },
  {
    slug: 'software-para-panaderias-produccion',
    solutions: [
      'software-para-panaderias',
      'software-de-inventario',
      'software-punto-de-venta',
    ],
    title: 'Software para panaderias: produccion, insumos y mostrador',
    description:
      'Software para panaderias en Colombia: venta por unidad o por peso, control de insumos y produccion, mermas, inventario, mostrador agil y cierre de caja diario.',
    keywords: [
      'software para panaderias',
      'POS para panaderia',
      'venta por peso en panaderia',
      'control de produccion panaderia',
      'sistema para panaderia Colombia',
    ],
    date: '2026-12-17',
    updated: '2026-12-17',
    readingMinutes: 7,
    cover: '/images/logo_pegazo.png',
    excerpt:
      'Una panaderia produce de madrugada y vende todo el dia: si no controlas insumos, produccion y mermas, la harina se te va sin que lo notes. Asi eliges el software correcto.',
    intro:
      'La panaderia es dos negocios en uno: una fabrica que produce de madrugada y un mostrador que vende todo el dia. El pan sale por unidad, la torta por porcion, el ponque por peso, y entre harina, huevos, mantequilla y azucar se mueve el grueso de tu costo. El reto no es vender (el pan se vende solo), es saber cuanto te costo producirlo, cuanto se vendio y cuanto se quedo sin vender. Un buen software para panaderias conecta la produccion con el mostrador para que la plata no se te vaya en mermas invisibles.',
    sections: [
      {
        h2: 'Vender por unidad y por peso sin enredos',
        body: [
          'En la panaderia conviven las dos formas de vender. El pan, los buñuelos y las almojabanas van por unidad; el ponque, la torta y algunos productos van por peso, con decimales. El sistema tiene que manejar las dos naturalmente, para que el cajero pese el producto o marque las unidades y el cobro salga bien.',
          'En el mostrador la velocidad importa, sobre todo en las horas de salida del pan caliente. Una venta agil, con el cambio calculado solo y varios medios de pago, hace que la fila de la manana y la de la tarde no se vuelva un tapon.',
        ],
      },
      {
        h2: 'La produccion: donde empieza tu costo',
        body: [
          'Aqui esta lo que diferencia a una panaderia ordenada de una que vive adivinando. Cada receta de produccion consume insumos: un batido de ponque lleva tantos huevos, tanta harina, tanta mantequilla. Cuando registras la produccion, el sistema descuenta esos insumos de la materia prima y sabes cuanto te costo producir cada lote.',
          'Eso te permite planear: cuanta harina y cuantos huevos necesitas para la produccion de manana, y pedir a tiempo para no quedarte varado. Y te dice la verdad del costo, para que fijes el precio del pan y la torta con margen, no a ojo.',
        ],
      },
      {
        h2: 'Insumos y materia prima bajo control',
        body: [
          'La panaderia maneja dos inventarios: el de producto terminado (lo que esta en la vitrina) y el de materia prima (la harina, los huevos, el azucar en la bodega). Un buen software lleva los dos, para que sepas que hay para vender y que hay para producir.',
        ],
        list: [
          'Inventario de materia prima: harina, huevos, mantequilla, azucar.',
          'Inventario de producto terminado en vitrina y mostrador.',
          'Receta por producto para descontar insumos al producir.',
          'Alertas de materia prima por agotarse antes de la jornada.',
          'Costo real por producto para fijar precios con margen.',
        ],
      },
      {
        h2: 'Mermas: lo que no se vendio tambien cuenta',
        body: [
          'El pan que no se vendio y amanecio duro, la torta que se partio, el producto que se regalo: todo eso es plata que salio y no entro. Si no lo registras, tu inventario queda inflado y nunca entiendes por que las cuentas no dan.',
          'Llevar la merma, aunque sea una vez al dia al cierre, te da el numero real: cuanto produces, cuanto vendes y cuanto se pierde. Con ese dato ajustas la produccion para no hornear de mas lo que no rota y para hornear mas de lo que se agota temprano.',
        ],
      },
      {
        h2: 'Caja diaria y reportes que guian la produccion',
        body: [
          'Al cierre, la caja debe cuadrar sola cruzando lo vendido contra el efectivo y los demas medios de pago. Pero el reporte mas util para una panaderia es el de que se vende mas y a que hora: eso te dice que hornear temprano, que reforzar en la tarde y que dejar de producir.',
          'Pegazo se configura como panaderia y conecta la venta por unidad o peso del mostrador con el control de insumos y la produccion, en una sola plataforma. Puedes verlo en la pagina de software para panaderias o creando tu cuenta para cargar tus propias recetas.',
        ],
      },
    ],
    faq: [
      {
        q: 'Puedo vender pan por unidad y productos por peso?',
        a: 'Si. Vendes el pan y los productos por unidad, y el ponque o la torta por kilo o libra con decimales, con el cobro correcto en cada caso y una venta agil en el mostrador.',
      },
      {
        q: 'El software controla los insumos de produccion?',
        a: 'Si. Con la receta cargada, al registrar la produccion se descuenta la materia prima (harina, huevos, mantequilla). Asi sabes cuanto te costo cada lote y cuando reponer.',
      },
      {
        q: 'Como controlo el pan que no se vendio?',
        a: 'Registrando la merma al cierre. Asi tu inventario queda real y ves cuanto produces, cuanto vendes y cuanto se pierde, para ajustar la produccion y no hornear de mas.',
      },
    ],
  },
  {
    slug: 'software-para-carnicerias-venta-por-peso',
    solutions: [
      'software-para-carnicerias',
      'software-punto-de-venta',
      'software-de-inventario',
    ],
    title: 'Software para carnicerias: vende por peso y cuida tu margen',
    description:
      'Guia para elegir software para carnicerias en Colombia: venta por peso con bascula, control de cortes, proveedores, mermas y fiado para que tu negocio deje de perder plata.',
    keywords: [
      'software para carnicerias',
      'venta por peso carniceria',
      'POS carniceria',
      'control de stock carne',
      'sistema para carniceria',
    ],
    date: '2026-12-17',
    updated: '2026-12-17',
    readingMinutes: 7,
    cover: '/images/logo_pegazo.png',
    excerpt:
      'En una carniceria la plata se va en los gramos y en lo que se daña. Asi debe funcionar un software que venda por peso, controle cortes, proveedores y mermas.',
    intro:
      'En una carniceria casi nada se vende por unidad: todo pasa por la bascula. Un kilo de costilla, media libra de molida, tres cuartos de pollo. Si el programa con el que cobras no entiende eso, cada venta se vuelve una cuenta a mano y, al final del mes, no sabes cuanto dejo cada corte ni cuanta carne se daño. Esta guia te muestra, sin tecnicismos, que debe resolver de verdad un software para carnicerias en Colombia.',
    sections: [
      {
        h2: 'Vender por peso no es un lujo, es lo basico',
        body: [
          'Lo primero que debe hacer el sistema es cobrar por peso con decimales: kilo, libra o arroba, segun como pidas tu clientela. Si el cliente lleva 0,750 de lomo, el software debe calcular el precio exacto sin que tengas que sacar la calculadora ni redondear a ojo, porque redondear todo el dia es plata que se pierde.',
          'Mejor aun si se conecta a la bascula: pones la carne, el peso entra solo al sistema y el precio sale al instante. Menos errores, menos filas y una cuenta que el cliente puede ver clarita.',
        ],
      },
      {
        h2: 'Cada corte con su precio y su costo',
        body: [
          'No es lo mismo la punta de anca que la molida corriente. Cada corte tiene su precio de venta y su costo, y de un mismo animal salen varios productos. El software debe dejarte organizar tu surtido por corte, con el precio por kilo de cada uno, para que al vender ya todo este cargado y nadie improvise precios en el mostrador.',
          'Cuando cada corte tiene su costo bien puesto, el reporte te dice la verdad: cual deja mas margen, cual casi no mueves y cual estas vendiendo practicamente al costo sin darte cuenta.',
        ],
      },
      {
        h2: 'Mermas y refrigeracion: el enemigo silencioso',
        body: [
          'La carne es perecedera. Lo que no vendes a tiempo se daña, se seca o toca rematarlo. Esa merma es plata que ya pagaste al proveedor y que no vuelve. Un buen software te deja registrar lo que se pierde para que lo veas como un numero, no como una sensacion.',
          'Con ese registro dejas de comprar a ciegas. Si ves que cada semana botas cierto porcentaje de un producto, ajustas lo que pides y cuidas tu margen.',
        ],
        list: [
          'Registra lo que se daña o se vence, por producto.',
          'Compara la merma contra lo que compraste esa semana.',
          'Detecta que cortes se dañan mas y pide menos de esos.',
          'Aprovecha los que estan por vencer en promociones a tiempo.',
        ],
      },
      {
        h2: 'Proveedores y compras bajo control',
        body: [
          'El precio de la carne cambia seguido, y si no registras a cuanto te entro cada compra, no sabes si estas ganando o perdiendo cuando subes el precio de venta. El sistema debe dejarte registrar cada compra a tu proveedor, con cantidades y costos, para que el stock se actualice solo y el costo quede al dia.',
          'Asi, cuando el proveedor te sube el kilo, tu sabes exactamente cuanto subir en el mostrador para no comerte tu propia ganancia.',
        ],
      },
      {
        h2: 'Fiado del barrio sin perder la cuenta',
        body: [
          'En el barrio se fia, y esta bien mientras quede registrado. El software debe dejarte marcar la venta como fiado en el mismo cobro, asociada al cliente, para que no termines anotando en un cuaderno que despues nadie entiende. Con recordatorios automaticos cobras sin pelear y recuperas esa plata que tienes afuera.',
        ],
      },
      {
        h2: 'Que hable como tu carniceria',
        body: [
          'El detalle que marca la diferencia es que el sistema no te obligue a adaptarte a el. Que diga kilo y libra, que te deje vender por peso de una, que organice cortes y proveedores como los manejas tu. Pegazo se configura para carnicerias: vende por peso con decimales, controla stock, costos, mermas y fiado, y te muestra en un reporte que corte te esta dando de comer y cual no.',
        ],
      },
    ],
    faq: [
      {
        q: 'Puedo vender por kilo, libra o arroba con decimales?',
        a: 'Si. En Pegazo cobras por peso con decimales, asi el cliente lleve 0,750 de un corte. Y si tienes bascula compatible, el peso puede entrar solo al sistema para evitar errores.',
      },
      {
        q: 'Como controlo la carne que se daña o se vence?',
        a: 'Puedes registrar las mermas por producto y ver su impacto en tu margen. Con ese dato ajustas cuanto comprar cada semana y botas menos.',
      },
      {
        q: 'Me sirve si tambien vendo pollo y productos refrigerados?',
        a: 'Si. Organizas todo tu surtido con su precio por peso o por unidad, controlas el stock de cada referencia y llevas tus compras a proveedores en el mismo sistema.',
      },
    ],
  },
  {
    slug: 'software-para-pescaderias-venta-por-peso',
    solutions: [
      'software-para-pescaderias',
      'software-de-inventario',
      'software-punto-de-venta',
    ],
    title: 'Software para pescaderias: venta por peso y cadena de frio',
    description:
      'Como elegir software para pescaderias en Colombia: venta por peso, control de rotacion y cadena de frio, proveedores y reportes para que el producto fresco no se te pierda.',
    keywords: [
      'software para pescaderias',
      'venta por peso pescado',
      'inventario pescaderia',
      'POS pescaderia',
      'sistema para pescaderia',
    ],
    date: '2026-12-17',
    updated: '2026-12-17',
    readingMinutes: 7,
    cover: '/images/logo_pegazo.png',
    excerpt:
      'El pescado es fresco, se vende por peso y se daña rapido. Asi debe funcionar un software que controle rotacion, cadena de frio, proveedores y costos del dia.',
    intro:
      'En una pescaderia trabajas contra el reloj. El producto llega fresco, se vende por peso y, lo que no sale en pocos dias, toca bajarlo de precio o botarlo. No hay negocio donde la rotacion importe tanto. Por eso el software que uses no puede ser el mismo de una tienda de ropa: tiene que entender el peso, el frio y la caducidad. Esto es lo que debe resolver de verdad.',
    sections: [
      {
        h2: 'Cobrar por peso, rapido y bien pesado',
        body: [
          'El mostrador de una pescaderia se mueve rapido y casi todo va por peso. El sistema debe cobrar por kilo o libra con decimales, para que un filete de 0,600 quede con su precio exacto sin cuentas a mano. Conectar la bascula ayuda todavia mas: pones el producto, el peso entra solo y la venta queda cerrada en segundos.',
          'Pesar bien no es solo exactitud con el cliente; es exactitud con tu plata. Un gramo mal cobrado cientos de veces al mes es margen que se te escapa.',
        ],
      },
      {
        h2: 'La rotacion manda: que sale y que se queda',
        body: [
          'En productos frescos, comprar de mas es tan malo como quedarse corto. El software debe darte reportes claros de que se vende rapido y que se queda, para que compres segun lo que de verdad rota y no segun la corazonada del dia anterior.',
          'Cuando ves la rotacion por producto, dejas de llenar la vitrina de lo que te gusta a ti y empiezas a llenarla de lo que compra la gente.',
        ],
        list: [
          'Mira que especies salen mas rapido en la semana.',
          'Detecta lo que casi no rota antes de que se dañe.',
          'Ajusta el pedido al proveedor segun lo que de verdad vendes.',
          'Baja a tiempo el precio de lo que esta por salir del frio.',
        ],
      },
      {
        h2: 'Cadena de frio y caducidad sin sorpresas',
        body: [
          'El frescor es tu reputacion. Un producto que se vencio o perdio frio no solo es plata perdida: es un cliente que no vuelve. Registrar las mermas y lo que se descarta te deja ver cuanto estas perdiendo por producto dañado y actuar antes de que se vuelva costumbre.',
          'Con ese numero sobre la mesa, decides mejor cuanto exhibir, cuanto guardar y que promover primero para que salga mientras esta en su punto.',
        ],
      },
      {
        h2: 'Proveedores y costos que cambian cada semana',
        body: [
          'El precio del pescado sube y baja segun la pesca, la temporada y el proveedor. Si no registras a cuanto te entro cada lote, terminas vendiendo a un precio que ya no cubre el costo de hoy. El sistema debe dejarte registrar cada compra con su costo, para que el stock y el costo queden al dia solos.',
          'Asi, cuando el precio de compra se dispara en Semana Santa o en fin de año, ajustas tus precios de venta con datos, no a ojo.',
        ],
      },
      {
        h2: 'Fiado e inventario en un solo lugar',
        body: [
          'Aunque el fuerte es la venta de contado, al cliente de confianza se le fia. Que quede registrado por cliente, con recordatorio, para que no se diluya la plata. Y que el inventario viva en el mismo sistema: cada venta descuenta el stock y te avisa cuando una referencia se esta agotando, sin llevar cuentas aparte.',
        ],
      },
      {
        h2: 'Pensado para producto fresco',
        body: [
          'Lo que diferencia a un buen software es que entienda tu realidad: peso, frio y rotacion rapida. Pegazo se configura para pescaderias: vendes por kilo o libra con decimales, controlas rotacion y mermas, registras tus compras a proveedores y ves en reportes que producto deja mas margen. Menos producto perdido, mas plata que se queda contigo.',
        ],
      },
    ],
    faq: [
      {
        q: 'El software vende por peso para pescado?',
        a: 'Si. Cobras por kilo o libra con decimales, y si tienes bascula compatible el peso puede entrar solo al sistema para agilizar el mostrador y evitar errores.',
      },
      {
        q: 'Como me ayuda con la rotacion y el producto que se daña?',
        a: 'Con los reportes ves que sale rapido y que se queda, y puedes registrar las mermas. Asi compras segun lo que rota y pierdes menos producto fresco.',
      },
      {
        q: 'Controla las compras cuando el precio cambia tanto?',
        a: 'Si. Registras cada compra con su costo, el stock se actualiza solo y sabes a cuanto te entro el producto para fijar tus precios de venta con datos reales.',
      },
    ],
  },
  {
    slug: 'software-para-fruver-y-verduras',
    solutions: [
      'software-para-fruver',
      'software-de-inventario',
      'software-punto-de-venta',
    ],
    title: 'Software para fruver: venta por peso y menos mermas',
    description:
      'Guia de software para fruver y verdulerias en Colombia: venta por peso con bascula, control de mermas y rotacion, precios que cambian, proveedores y reportes de lo que mas sale.',
    keywords: [
      'software para fruver',
      'sistema para verduleria',
      'venta por peso frutas y verduras',
      'control de mermas',
      'POS fruver',
    ],
    date: '2026-12-17',
    updated: '2026-12-17',
    readingMinutes: 7,
    cover: '/images/logo_pegazo.png',
    excerpt:
      'En un fruver el margen se va en la merma y en los precios que cambian cada semana. Asi debe funcionar un software que venda por peso y cuide cada racimo.',
    intro:
      'Un fruver es de los negocios mas dificiles de controlar: casi todo se vende por peso, los precios cambian cada semana segun la plaza, y lo que no se vende a tiempo se madura, se pasa y se bota. El margen es estrecho y se defiende en el detalle. Un buen software para fruver no te va a quitar la merma, pero si te deja verla, medirla y reducirla. Esto es lo que debe resolver.',
    sections: [
      {
        h2: 'Venta por peso, como pide la plaza',
        body: [
          'La mayoria de tu surtido se vende por peso: la libra de tomate, el kilo de papa, la arroba de platano. El software debe cobrar por peso con decimales en cualquiera de esas medidas, calcular el precio exacto y, si conectas la bascula, dejar que el peso entre solo al sistema para que la fila avance rapido.',
          'Que el cliente vea un precio claro y bien pesado genera confianza, y que tu no tengas que redondear a mano cada venta te cuida el margen todo el dia.',
        ],
      },
      {
        h2: 'La merma es el enemigo numero uno',
        body: [
          'En frutas y verduras, lo que no se vende se daña. Esa merma es la mayor fuga de plata del negocio y casi siempre se maneja a sentimiento. El software debe dejarte registrar lo que se pierde por producto, para que sepas con numeros cuanto te esta costando y donde.',
          'Cuando la merma es un dato y no una sensacion, cambias la forma de comprar: pides menos de lo que se te daña, mueves primero lo que esta maduro y usas promociones para sacar a tiempo lo que esta por pasarse.',
        ],
        list: [
          'Registra lo que se daña o se pasa, por producto.',
          'Mira que frutas y verduras generan mas perdida.',
          'Ajusta el pedido para no sobrecomprar lo perecedero.',
          'Saca con promociones lo que esta por madurar del todo.',
        ],
      },
      {
        h2: 'Precios que cambian cada semana',
        body: [
          'El aguacate que esta barato hoy puede estar carisimo en quince dias. En un fruver los precios de compra bailan, y si no los actualizas, vendes perdiendo. El sistema debe dejarte cambiar precios de forma rapida y registrar a cuanto te entro cada producto, para que la venta siempre vaya por encima del costo de hoy.',
          'Asi dejas de vender a precios viejos y reaccionas a la plaza el mismo dia, no cuando ya perdiste la semana.',
        ],
      },
      {
        h2: 'Rotacion: comprar lo que de verdad sale',
        body: [
          'No todo rota igual. Hay productos que vuelan y otros que se quedan mirando al cliente. Los reportes de que mas se vende, y cuando, te dicen que reponer a diario y que pedir en poca cantidad. Comprar con datos, y no por costumbre, es lo que mantiene la vitrina fresca y el margen sano.',
        ],
      },
      {
        h2: 'Proveedores, plaza y fiado del barrio',
        body: [
          'Registrar tus compras a la central de abastos o a tus proveedores mantiene el costo y el stock al dia. Y como en todo negocio de barrio, al cliente de confianza se le fia: que quede registrado por cliente, con recordatorio, para que esa plata no se pierda entre un dia y otro.',
        ],
      },
      {
        h2: 'Hecho para un fruver, no para una multinacional',
        body: [
          'Lo que marca la diferencia es que el sistema entienda tu negocio: peso, merma y precios que cambian. Pegazo se configura para fruver y verdulerias: vendes por kilo, libra o arroba con decimales, registras mermas, cambias precios rapido, llevas tus compras y ves en reportes que producto deja mas. Menos perdida en lo que se daña, mas plata en caja.',
        ],
      },
    ],
    faq: [
      {
        q: 'Puedo vender por kilo, libra y arroba?',
        a: 'Si. En Pegazo cobras por peso con decimales en la medida que uses, y si conectas una bascula compatible el peso entra solo al sistema para agilizar la fila.',
      },
      {
        q: 'Como controlo las mermas de frutas y verduras?',
        a: 'Puedes registrar lo que se daña o se pasa por producto y ver su impacto en tu margen. Con ese dato ajustas cuanto comprar y botas menos.',
      },
      {
        q: 'Sirve si mis precios cambian cada semana?',
        a: 'Si. Cambias precios de forma rapida y registras el costo de cada compra, para vender siempre por encima de lo que te entro el producto esta semana.',
      },
    ],
  },
  {
    slug: 'software-para-licoreras',
    solutions: [
      'software-para-licoreras',
      'software-punto-de-venta',
      'software-de-facturacion',
    ],
    title: 'Software para licoreras: venta rapida, stock y facturacion',
    description:
      'Como elegir software para licoreras en Colombia: venta rapida con codigo de barras, control de stock por referencia, proveedores, promociones, facturacion DIAN y domicilios.',
    keywords: [
      'software para licoreras',
      'POS licorera',
      'inventario licorera',
      'control de stock licores',
      'sistema para licorera',
    ],
    date: '2026-12-17',
    updated: '2026-12-17',
    readingMinutes: 6,
    cover: '/images/logo_pegazo.png',
    excerpt:
      'En una licorera la venta es rapida y el inventario vale plata. Asi debe funcionar un software con codigo de barras, control de stock, promos y facturacion DIAN.',
    intro:
      'Una licorera tiene dos cosas que la definen: la venta es rapida, sobre todo en fines de semana y fechas especiales, y el inventario vale mucha plata por cada botella en el estante. Si el software no cobra agil y no controla el stock de cada referencia, se te va la ganancia en faltantes, descuadres y producto que nadie sabe donde quedo. Esto es lo que debes buscar.',
    sections: [
      {
        h2: 'Venta rapida con codigo de barras',
        body: [
          'En hora pico no puedes buscar cada producto en una lista. El sistema debe dejarte vender con lector de codigo de barras: pasas la botella, el precio sale solo y cobras en segundos, en efectivo, tarjeta, transferencia o fiado. Menos filas y menos errores de digitacion, que al final del dia son descuadres.',
          'Esa velocidad es dinero directo: en un viernes en la noche, cada minuto de fila es una venta que se puede ir a la tienda de al lado.',
        ],
      },
      {
        h2: 'Inventario que vale plata, bajo control',
        body: [
          'Cada referencia tiene su stock y su costo, y en una licorera el inventario es buena parte de tu capital. El software debe llevar el stock en tiempo real, descontar al vender y avisarte cuando una referencia se esta agotando, para que nunca te quedes sin lo que mas se vende ni te sobre lo que no rota.',
          'Un inventario confiable tambien te cuida de las fugas: cuando el stock del sistema no cuadra con lo que hay en el estante, lo ves a tiempo y no un mes despues.',
        ],
        list: [
          'Stock en tiempo real por cada referencia.',
          'Alertas de productos por agotarse.',
          'Costo por producto para saber cuanto deja cada venta.',
          'Control de faltantes para detectar fugas a tiempo.',
        ],
      },
      {
        h2: 'Proveedores, precios y promociones',
        body: [
          'Registrar tus compras a proveedores mantiene el costo y el stock al dia, y te deja negociar mejor cuando sabes cuanto y cada cuanto compras. Para mover producto, el sistema debe manejar precios y promociones (combos, descuentos por cantidad) sin descuadrar tu margen, que es facil de perder cuando ofreces el segundo a mitad de precio sin hacer la cuenta.',
        ],
      },
      {
        h2: 'Facturacion electronica DIAN, en regla',
        body: [
          'Vender licor te pone en la mira de la formalidad, y cada vez mas clientes y empresas piden factura. El software debe emitir factura electronica validada ante la DIAN desde el mismo punto de venta, sin salir a otra plataforma ni hacer doble digitacion. Facturar en regla te evita sustos y te abre la puerta a vender a negocios que exigen soporte.',
          'Que la factura salga del mismo cobro, en segundos, es la diferencia entre cumplir sin friccion y volverlo un tramite que frena la fila.',
        ],
      },
      {
        h2: 'Domicilios y fiado sin descuadres',
        body: [
          'Hoy buena parte de la venta de licor es a domicilio. El sistema debe dejarte manejar esos pedidos y sus pagos sin perder el control del inventario, y registrar el fiado del cliente de confianza con recordatorio, para que la plata que sale en producto siempre vuelva, sea en caja o cobrada despues.',
        ],
      },
    ],
    faq: [
      {
        q: 'Puedo vender con lector de codigo de barras?',
        a: 'Si. Cargas y vendes tus productos por codigo de barras, asi cobras en segundos y agilizas la fila en los momentos de mas movimiento.',
      },
      {
        q: 'Emite factura electronica para la DIAN?',
        a: 'Si. Pegazo emite factura electronica validada ante la DIAN desde el mismo punto de venta, sin doble digitacion ni salir a otra plataforma.',
      },
      {
        q: 'Controla el stock de cada referencia y las promociones?',
        a: 'Si. Llevas el stock en tiempo real con alertas de agotados y manejas precios y promociones sin descuadrar tu margen.',
      },
    ],
  },
  {
    slug: 'software-para-supermercados-colombia',
    solutions: [
      'software-para-supermercados',
      'software-de-inventario',
      'software-punto-de-venta',
    ],
    title: 'Software para supermercados en Colombia: cajas, stock y sedes',
    description:
      'Guia de software para supermercados en Colombia: cajas rapidas con codigo de barras, venta por peso, inventario de miles de productos, promociones y varias sedes consolidadas.',
    keywords: [
      'software para supermercados',
      'sistema para autoservicio',
      'POS supermercado Colombia',
      'inventario supermercado',
      'software para mercado',
    ],
    date: '2026-12-17',
    updated: '2026-12-17',
    readingMinutes: 8,
    cover: '/images/logo_pegazo.png',
    excerpt:
      'Un supermercado mezcla miles de productos, varias cajas, venta por peso y perecederos. Asi debe funcionar el software que lo sostiene sin descuadres.',
    intro:
      'Un supermercado o autoservicio es el negocio mas completo de todos: miles de referencias, varias cajas trabajando al tiempo, productos por unidad y por peso, perecederos que caducan y, muchas veces, mas de una sede. Es justo donde un software mal elegido mas duele, porque cualquier descuadre se multiplica por el volumen. Esta guia te muestra que debe resolver de verdad un software para supermercados en Colombia.',
    sections: [
      {
        h2: 'Cajas rapidas que no hacen fila',
        body: [
          'En un autoservicio la velocidad en caja es la experiencia del cliente. El sistema debe vender con codigo de barras para pasar cada producto en un segundo, cobrar en cualquier medio y entregar el cambio sin cuentas a mano. Una caja lenta en hora pico es una fila que espanta y una venta que se pierde.',
          'Y cuando tienes varias cajas abiertas, cada una debe trabajar sobre el mismo inventario y la misma informacion, para que al cierre todo cuadre sin rompecabezas.',
        ],
      },
      {
        h2: 'Unidad y peso conviviendo en la misma caja',
        body: [
          'Un supermercado vende una caja de galletas por unidad y, en la misma cuenta, medio kilo de queso o una libra de tomate por peso. El software tiene que manejar las dos cosas sin cambiar de pantalla: cobrar por codigo de barras lo empacado y por peso con decimales lo del fruver, la carniceria o el granel, idealmente conectado a la bascula.',
          'Esa mezcla es lo que diferencia a un software pensado para supermercado de uno de tienda normal, que solo sabe vender por unidad.',
        ],
      },
      {
        h2: 'Inventario de miles de productos, confiable',
        body: [
          'Con tanto surtido, el inventario a ojo es imposible. El sistema debe llevar el stock en tiempo real de cada referencia, descontar en cada venta y avisarte de agotados, para que las gondolas no se vacien de lo que mas rota ni se llenen de lo que no sale.',
          'Y como parte del surtido es perecedero, debe dejarte controlar mermas y caducidad, porque en volumen lo que se vence es una fuga de plata grande y silenciosa.',
        ],
        list: [
          'Stock en tiempo real de miles de referencias.',
          'Alertas de agotados para reponer a tiempo.',
          'Venta por peso para perecederos y granel.',
          'Control de mermas y caducidad en frescos.',
          'Reportes de rotacion para saber que reponer y que dejar.',
        ],
      },
      {
        h2: 'Promociones y precios sin descuadrar el margen',
        body: [
          'Las ofertas mueven el supermercado: el 2x1, la segunda unidad con descuento, el combo del mercado. El software debe manejar promociones y cambios de precio de forma controlada, para que el descuento que das siga dejando margen y no se convierta en vender a perdida por no hacer la cuenta.',
          'Registrar bien las compras a proveedores completa el cuadro: sabes a cuanto te entro cada producto y cuanto puedes ceder en una promo sin quedar en rojo.',
        ],
      },
      {
        h2: 'Varias sedes y facturacion en regla',
        body: [
          'Si tienes o vas a tener mas de un punto, necesitas verlos por separado y consolidados. El sistema debe ser multi-sede, para que compares el rendimiento de cada local y veas el total del negocio en un solo lugar. Y como el supermercado factura mucho, debe emitir factura electronica validada ante la DIAN desde la caja, sin friccion.',
        ],
      },
      {
        h2: 'Reportes para decidir como dueño',
        body: [
          'Al final, lo que te interesa es saber que comprar, que deja mas margen y como va cada sede. Un buen software te entrega eso sin exportar a Excel: ventas del dia por caja y por sede, productos que mas rotan y margen por categoria. Pegazo se configura para supermercados y autoservicios: cajas rapidas con codigo de barras, venta por peso, inventario grande, promociones, multi-sede y facturacion DIAN, todo en la nube y en una sola plataforma.',
        ],
      },
    ],
    faq: [
      {
        q: 'Funciona con lector de codigo de barras y varias cajas?',
        a: 'Si. Vendes por codigo de barras en cada caja y todas trabajan sobre el mismo inventario e informacion, para que el cierre cuadre sin rompecabezas.',
      },
      {
        q: 'Maneja productos por peso como fruver o carniceria?',
        a: 'Si. En la misma cuenta cobras por unidad lo empacado y por peso con decimales los perecederos y el granel, idealmente conectado a la bascula.',
      },
      {
        q: 'Puedo consolidar varias sedes y facturar ante la DIAN?',
        a: 'Si. Pegazo es multi-sede: ves cada local por separado y todo consolidado, y emite factura electronica validada ante la DIAN desde la caja.',
      },
    ],
  },
  {
    slug: 'software-para-tienda-de-ropa-y-calzado',
    solutions: [
      'software-para-ropa-y-calzado',
      'software-de-inventario',
      'software-para-tienda-online',
    ],
    title:
      'Software para tienda de ropa: controla tallas, colores y temporadas',
    description:
      'Como un software para tienda de ropa controla tallas y colores, evita quiebres de stock y te dice que referencia reponer segun lo que de verdad se vende.',
    keywords: [
      'software para tienda de ropa',
      'inventario por talla y color',
      'POS tienda de ropa',
      'sistema para boutique',
      'software para calzado Colombia',
    ],
    date: '2026-12-17',
    updated: '2026-12-17',
    readingMinutes: 7,
    cover: '/images/logo_pegazo.png',
    excerpt:
      'En ropa y calzado no vendes productos, vendes tallas y colores. Asi controlas cada variante, dejas de perder ventas por quiebres de stock y compras segun lo que de verdad sale.',
    intro:
      'Una tienda de ropa o de calzado tiene un reto que casi ningun otro negocio vive: la misma referencia existe en cinco tallas y tres colores, y cada combinacion es, en la practica, un producto distinto. Si manejas todo como "un solo articulo", nunca sabes que talla se agoto ni que color se quedo colgado toda la temporada. En esta guia te mostramos como un software para tienda de ropa pone orden en ese inventario, para que vendas mas y compres mejor.',
    sections: [
      {
        h2: 'El dolor real de una tienda de ropa: la variante',
        body: [
          'El problema no es vender; es saber que tienes. Una blusa en tallas S, M, L y XL por tres colores son doce combinaciones distintas. Cuando el cliente pregunta por la talla M en azul y tu no sabes si la tienes sin ir a mirar al estante, ya perdiste tiempo y, muchas veces, la venta.',
          'Controlar por variante (talla y color de cada referencia) es lo que separa una tienda que improvisa de una que vende con seguridad. Cada combinacion lleva su propio stock, su propia alerta de agotado y su propio historial de ventas.',
        ],
      },
      {
        h2: 'Que mirar en un software para tienda de ropa',
        body: [
          'No todos los sistemas manejan bien las variantes. Antes de decidirte, confirma que el software resuelva lo que de verdad vive tu negocio:',
        ],
        list: [
          'Inventario por talla y color, con stock independiente para cada combinacion.',
          'Alertas de agotado por variante, no solo por referencia general.',
          'Codigos de barras por variante, para vender rapido en el mostrador.',
          'Manejo de temporadas, colecciones y descuentos de liquidacion.',
          'Cambios y devoluciones sin descuadrar el inventario (clave en ropa).',
          'Tienda online conectada al mismo stock, sin cargar productos dos veces.',
          'Reportes de que talla y color se vende mas en cada referencia.',
        ],
      },
      {
        h2: 'Quiebre de stock: la venta que se va a la competencia',
        body: [
          'En ropa, el quiebre de stock es brutal: si te quedas sin la talla M del jean que mas sale, ese cliente no compra la L "para completar", se va a otra tienda. Un software que te avisa cuando una variante esta por agotarse te deja reponer a tiempo las tallas centrales, que son las que mueven el grueso de las ventas.',
          'Al mismo tiempo, el reporte de rotacion te muestra lo contrario: esa referencia que compraste en diez colores y de la que solo salen dos. Esa es la plata muerta colgada en la vitrina, y verla a tiempo evita que la vuelvas a pedir.',
        ],
      },
      {
        h2: 'Cambios, devoluciones y fiado sin descuadres',
        body: [
          'El cambio de talla es pan de cada dia en una tienda de ropa, sobre todo despues de fechas de regalo. Que el sistema procese la devolucion y devuelva la prenda al inventario en su talla y color correctos te evita cuadres eternos al final del mes.',
          'Y aunque no todas las tiendas de ropa fian, muchas manejan separados y abonos: la clienta aparta el vestido con una parte y lo paga en cuotas. Registrar ese abono asociado a la clienta, con recordatorio, es lo que evita que el separado se vuelva un lio en un cuaderno.',
        ],
      },
      {
        h2: 'De la vitrina a la tienda online con un solo inventario',
        body: [
          'Cada vez mas ventas de ropa empiezan en Instagram o WhatsApp. El error clasico es llevar un inventario para el local y otro para lo que vendes por internet: terminas prometiendo una talla que ya vendiste en el mostrador. Con la tienda online conectada al mismo stock, lo que sale por un canal se descuenta del otro en tiempo real.',
          'En Pegazo configuras tu negocio como tienda de ropa y calzado: el sistema habla de tallas, colores y referencias, y puedes sumar la tienda online sin cargar los productos dos veces. Puedes verlo en la pagina de software para ropa y calzado.',
        ],
      },
    ],
    faq: [
      {
        q: 'Como controlo la misma prenda en varias tallas y colores?',
        a: 'Cada referencia maneja sus variantes por talla y color, y cada combinacion lleva su propio stock, su codigo de barras y su alerta de agotado. Asi sabes exactamente que talla y color tienes sin ir a revisar el estante.',
      },
      {
        q: 'El software me ayuda con los cambios de talla?',
        a: 'Si. Procesas el cambio o la devolucion y la prenda vuelve al inventario en su talla y color correctos, sin descuadrar tu stock ni tu caja, algo muy comun despues de temporadas de regalo.',
      },
      {
        q: 'Puedo vender en el local y por internet con el mismo inventario?',
        a: 'Si. La tienda online queda conectada al mismo stock del punto fisico, asi que cargas cada referencia una sola vez y lo que vendes por un canal se descuenta del otro en tiempo real.',
      },
    ],
  },
  {
    slug: 'software-para-droguerias-y-farmacias',
    solutions: [
      'software-para-droguerias',
      'software-de-inventario',
      'software-punto-de-venta',
    ],
    title: 'Software para droguerias: controla vencimientos, lotes y caja',
    description:
      'Como un software para droguerias controla vencimientos y lotes, vende rapido por codigo de barras, maneja el fiado del barrio y cuadra la caja sin perder plata.',
    keywords: [
      'software para droguerias',
      'software para farmacias',
      'control de vencimientos medicamentos',
      'POS drogueria Colombia',
      'inventario por lotes',
    ],
    date: '2026-12-17',
    updated: '2026-12-17',
    readingMinutes: 7,
    cover: '/images/logo_pegazo.png',
    excerpt:
      'En una drogueria el inventario es delicado: miles de referencias, codigos parecidos y fechas de vencimiento. Asi evitas perder plata por producto vencido o agotado.',
    intro:
      'Una drogueria no es una tienda cualquiera: manejas cientos o miles de referencias, muchas con nombres y presentaciones parecidas, y casi todas con fecha de vencimiento. Un producto que se vence en el estante es plata perdida; uno que se agota es una venta que se va al competidor de la esquina. En esta guia te mostramos que debe resolver un software para droguerias para que el mostrador sea rapido y el inventario deje de ser un dolor de cabeza.',
    sections: [
      {
        h2: 'El vencimiento: tu mayor fuga de plata',
        body: [
          'En la mayoria de negocios el inventario solo se agota; en una drogueria tambien se vence. Un lote de un medicamento que pasa su fecha no se puede vender, y esa perdida sale directa de tu bolsillo. Por eso el control por lote y fecha de vencimiento no es un lujo, es lo que te protege el margen.',
          'Un buen software te deja ver que productos estan proximos a vencerse para sacarlos en promocion a tiempo, y aplica la logica de vender primero lo que vence antes. Asi dejas de descubrir el lote vencido cuando ya es tarde.',
        ],
      },
      {
        h2: 'Velocidad en el mostrador con codigo de barras',
        body: [
          'En una drogueria la fila se hace rapido: alguien que viene por un acetaminofen no quiere esperar mientras buscas el precio. Vender por codigo de barras es lo que te deja cobrar en segundos, sin equivocarte de presentacion entre productos que se parecen.',
          'El cobro tiene que aceptar lo de siempre: efectivo, tarjeta, transferencia y tambien fiado para el cliente del barrio de toda la vida. Y al cerrar el dia, la caja debe cuadrar sola contra lo vendido, sin que te quedes de noche buscando el descuadre.',
        ],
      },
      {
        h2: 'Inventario grande sin perder el control',
        body: [
          'Manejar miles de referencias a mano es imposible. El sistema debe mantener el stock en tiempo real: cada venta descuenta, cada compra al proveedor suma, y las alertas te avisan antes de quedarte sin lo que mas rota.',
          'Eso tambien ordena las compras. En vez de pedir "lo que parece que falta", pides segun lo que de verdad se esta agotando y lo que mas se vende, sin sobrecargarte de producto que se va a quedar quieto hasta vencerse.',
        ],
        list: [
          'Stock en tiempo real que se descuenta en cada venta.',
          'Alertas de agotado para reponer lo que mas rota.',
          'Control por lote y fecha de vencimiento.',
          'Registro de compras a proveedores para controlar costos.',
          'Precios y promociones sin descuadrar el margen.',
          'Reportes de que se vende mas y que reponer.',
        ],
      },
      {
        h2: 'Fiado del barrio, pero con control',
        body: [
          'En muchas droguerias de barrio el fiado es parte del servicio: el vecino lleva el remedio hoy y paga cuando le llega la plata. El problema no es fiar, es fiar sin registro. Cuando cada credito queda asociado al cliente, con su saldo y recordatorios de cuota, esa plata deja de perderse en la memoria.',
          'Asi mantienes la cercania que fideliza al cliente de confianza, pero sin que la cartera se te vuelva un hueco a fin de mes.',
        ],
      },
      {
        h2: 'Que se adapte a la drogueria, no al reves',
        body: [
          'Un software pensado para una tienda de ropa te sobra con tallas y colores y te falta con vencimientos. En Pegazo configuras tu negocio como drogueria o farmacia y el sistema muestra solo lo que necesitas: venta rapida por codigo, control de inventario amplio y cuadre de caja, con el vocabulario de tu mostrador. Puedes verlo en la pagina de software para droguerias.',
        ],
      },
    ],
    faq: [
      {
        q: 'El software me avisa de los productos proximos a vencerse?',
        a: 'Si. Con el control por lote y fecha de vencimiento puedes ver que productos estan por vencerse y sacarlos en promocion a tiempo, en vez de descubrir el lote perdido cuando ya no se puede vender.',
      },
      {
        q: 'Sirve para una drogueria con miles de productos?',
        a: 'Si. Pegazo maneja inventarios grandes en tiempo real, con alertas de agotados y venta por codigo de barras para que el mostrador sea rapido incluso con un surtido enorme.',
      },
      {
        q: 'Puedo llevar el fiado de mis clientes del barrio?',
        a: 'Si. Cada credito queda asociado al cliente, con su saldo y recordatorios de las cuotas, para que fiar siga siendo un servicio y no una plata que se pierde.',
      },
    ],
  },
  {
    slug: 'software-para-ferreterias',
    solutions: [
      'software-para-ferreterias',
      'software-de-inventario',
      'crm-para-negocios',
    ],
    title: 'Software para ferreterias: referencias, cartera y cotizaciones',
    description:
      'Como un software para ferreterias controla miles de referencias, maneja la cartera del credito, pasa cotizaciones y vende por unidad, metro o peso.',
    keywords: [
      'software para ferreterias',
      'inventario ferreteria',
      'cartera ferreteria',
      'cotizaciones ferreteria',
      'POS ferreteria Colombia',
    ],
    date: '2026-12-17',
    updated: '2026-12-17',
    readingMinutes: 8,
    cover: '/images/logo_pegazo.png',
    excerpt:
      'Una ferreteria vive del detalle: miles de referencias, tornillos por unidad, cable por metro y clientes a credito. Asi lo controlas todo sin que se te pierda plata.',
    intro:
      'Pocos negocios tienen un inventario tan grande y tan variado como una ferreteria: desde un tornillo que vale cien pesos hasta una pulidora de varios cientos de miles, pasando por cable que se vende por metro y pintura por galon o por litro. Sumale que el maestro de obra te compra a credito y que el cliente serio pide cotizacion antes de decidir, y entenderas por que una ferreteria sin sistema vive en el desorden. En esta guia vemos como un software para ferreterias pone todo eso en orden.',
    sections: [
      {
        h2: 'Miles de referencias: el inventario que nadie recuerda de memoria',
        body: [
          'El dueño de una ferreteria con años de experiencia se sabe donde esta cada cosa, pero no cuanto le queda de cada una. Y ahi se pierde plata: te quedas sin la broca que mas piden justo cuando llega el cliente, o descubres que tienes cuarenta cajas de un producto que no rota.',
          'Un software que maneja inventario grande en tiempo real resuelve eso: cada venta descuenta, cada compra suma y las alertas te avisan antes de quedarte sin lo que mas mueve. Con miles de referencias, esa es la diferencia entre adivinar y saber.',
        ],
      },
      {
        h2: 'Vender por unidad, por medida o por peso',
        body: [
          'Una ferreteria no vende todo igual. Hay articulos por unidad (un martillo), por medida (cable y manguera por metro, tela por rollo) y a veces por peso (puntillas o tornillos a granel). El sistema tiene que manejar esas tres formas sin obligarte a inventar trucos.',
          'Cuando el software permite vender fracciones y medidas con decimales, cobras exactamente lo que despachas: tres metros y medio de cable, no "como cuatro". Eso cuida tu margen en los productos que mas se venden sueltos.',
        ],
      },
      {
        h2: 'Cartera y fiado: el credito del maestro de obra',
        body: [
          'En ferreteria el credito es el pan de cada dia: el contratista lleva material para la obra y paga al corte. Sin control, esa cartera se vuelve un monton de vales sueltos y nunca sabes cuanto tienes "en la calle".',
          'Un buen software lleva cada credito asociado al cliente, con su saldo, sus plazos y recordatorios de cobro. Asi sabes de un vistazo quien esta al dia, quien va a vencer y a quien ya toca llamar, sin pelear y sin perder la relacion con tu mejor cliente.',
        ],
      },
      {
        h2: 'Cotizaciones que se vuelven venta',
        body: [
          'El cliente que va a arreglar una casa no compra al primer precio: pide cotizacion y compara. Si tu cotizacion es un papel escrito a mano, pierdes tiempo y te arriesgas a equivocarte en las sumas. Pasar una cotizacion ordenada, con precios y cantidades, te hace ver serio y te ayuda a cerrar.',
          'Y lo clave: que esa cotizacion se convierta en venta con un clic cuando el cliente la aprueba, descontando el inventario, sin volver a digitar nada. Ahi es donde el software te ahorra tiempo y errores.',
        ],
        list: [
          'Cotizacion con cantidades, precios y total claro.',
          'Conversion a venta sin volver a digitar los productos.',
          'Descuento automatico del inventario al facturar.',
          'Historial de cotizaciones por cliente para hacer seguimiento.',
        ],
      },
      {
        h2: 'Compras y proveedores bajo control',
        body: [
          'En ferreteria el costo cambia seguido y manejas varios proveedores por el mismo tipo de producto. Registrar las compras con su costo te deja saber cuanto te esta dejando de verdad cada venta, no solo cuanto cobraste.',
          'En Pegazo configuras tu negocio como ferreteria: inventario grande, cartera, cotizaciones y venta por unidad o medida, todo con el vocabulario de tu mostrador. Puedes verlo en la pagina de software para ferreterias.',
        ],
      },
    ],
    faq: [
      {
        q: 'Sirve para una ferreteria con miles de referencias?',
        a: 'Si. Pegazo maneja inventarios grandes en tiempo real, con alertas de agotados, para que controles miles de referencias sin tener que recordar de memoria cuanto te queda de cada una.',
      },
      {
        q: 'Puedo vender cable por metro o tornillos a granel?',
        a: 'Si. Vendes por unidad, por medida (metro) o por peso con decimales, asi cobras exactamente lo que despachas y cuidas el margen en lo que vendes suelto.',
      },
      {
        q: 'Como controlo el credito de los contratistas?',
        a: 'Cada credito queda asociado al cliente con su saldo, sus plazos y recordatorios de cobro, para que sepas cuanto tienes en la calle, quien va a vencer y a quien toca llamar sin perder la relacion.',
      },
    ],
  },
  {
    slug: 'software-para-papelerias',
    solutions: [
      'software-para-papelerias',
      'software-punto-de-venta',
      'software-de-inventario',
    ],
    title:
      'Software para papelerias: productos, fotocopias y temporada escolar',
    description:
      'Como un software para papelerias cobra productos y servicios de impresion en la misma caja, controla el inventario y aguanta la temporada escolar.',
    keywords: [
      'software para papelerias',
      'POS papeleria',
      'servicios de impresion papeleria',
      'inventario papeleria',
      'sistema para papeleria Colombia',
    ],
    date: '2026-12-17',
    updated: '2026-12-17',
    readingMinutes: 6,
    cover: '/images/logo_pegazo.png',
    excerpt:
      'Una papeleria vende mil cosas pequeñas y ademas presta servicios como fotocopias e impresion. Asi cobras todo en una sola caja y aguantas la temporada escolar sin caos.',
    intro:
      'Una papeleria es de los negocios con el surtido mas variado y menudo que existe: lapices, cuadernos, resmas, cartulinas, articulos de regalo y, encima, servicios como fotocopias, impresiones y plastificado. El reto no es solo controlar tantas referencias pequeñas, sino cobrar productos y servicios en la misma venta, y aguantar sin descuadres la locura de la temporada escolar. Veamos que debe tener un software para papelerias.',
    sections: [
      {
        h2: 'Productos y servicios en la misma caja',
        body: [
          'Lo que hace distinta a una papeleria es que no solo vende cosas: tambien cobra servicios. Una misma venta puede ser dos esferos, un cuaderno y veinte fotocopias. Si el sistema solo entiende productos con inventario, te toca sacar las fotocopias "por fuera" y la caja nunca cuadra.',
          'Un buen software para papelerias maneja los servicios (fotocopias, impresion en blanco y negro o color, plastificado, anillado) como items que cobras en la misma venta, aunque no descuenten stock. Asi todo entra por la misma caja y el cierre del dia da.',
        ],
      },
      {
        h2: 'Muchas referencias pequeñas, poco margen',
        body: [
          'En papeleria cada producto deja poco, asi que la plata esta en el volumen y en no perder plata en el detalle. Controlar el inventario de tantas referencias pequeñas a mano es imposible, y ahi se escapan unidades sin que te des cuenta.',
          'Con el inventario que se descuenta solo en cada venta y alertas de agotado, sabes que reponer sin tener que contar lapiz por lapiz. Y los reportes te dicen cuales son esos pocos productos que de verdad mueven la caja.',
        ],
      },
      {
        h2: 'La temporada escolar: tu mes de oro (y de caos)',
        body: [
          'Para muchas papelerias, lo que se vende en enero y febrero sostiene buena parte del año. En esos dias la fila no para y cualquier lentitud en el cobro es una venta que se pierde. Vender rapido, con codigo de barras para lo que se pueda, es lo que te deja atender esa avalancha sin estres.',
          'Prepararse para la temporada tambien es comprar bien: los reportes del año anterior te dicen que se agoto primero y que se quedo, para que pidas con cabeza y no te sobre mercancia en marzo.',
        ],
        list: [
          'Venta rapida en el mostrador, con codigo de barras cuando aplica.',
          'Cobro mixto de productos y servicios en la misma factura.',
          'Alertas de agotado para reponer lo clave en plena temporada.',
          'Reportes de la temporada anterior para comprar sin excesos.',
          'Cierre de caja diario que cuadra solo, incluso en dias de alto volumen.',
        ],
      },
      {
        h2: 'Fiado a colegios, oficinas y clientes fijos',
        body: [
          'La papeleria del barrio suele tener clientes que compran a credito: el colegio de al lado, la oficina que manda por resmas, el vecino de siempre. Ese fiado, bien llevado, fideliza; mal llevado, se pierde en papelitos.',
          'Registrar cada credito a nombre del cliente, con recordatorios de cuota, te deja seguir dando esa confianza sin que la cartera se te vuelva un lio. En Pegazo configuras tu negocio como papeleria y manejas productos, servicios y fiado en un solo lugar. Puedes verlo en la pagina de software para papelerias.',
        ],
      },
    ],
    faq: [
      {
        q: 'Puedo cobrar fotocopias e impresiones junto con los productos?',
        a: 'Si. Los servicios como fotocopias, impresion, plastificado o anillado se cobran como items en la misma venta que los productos, aunque no descuenten inventario, para que todo entre por la misma caja y el cierre cuadre.',
      },
      {
        q: 'Me sirve para controlar tantas referencias pequeñas?',
        a: 'Si. El inventario se descuenta solo en cada venta y recibes alertas de agotado, asi sabes que reponer sin contar unidad por unidad, que es imposible con el surtido menudo de una papeleria.',
      },
      {
        q: 'Puedo fiar a colegios u oficinas?',
        a: 'Si. Registras cada credito asociado al cliente, con recordatorios de las cuotas, para seguir dando esa confianza a tus clientes fijos sin que la cartera se te desordene.',
      },
    ],
  },
  {
    slug: 'software-para-panaleria-y-productos-de-bebe',
    solutions: [
      'software-para-panaleria',
      'software-de-inventario',
      'crm-para-negocios',
    ],
    title: 'Software para pañaleras: tallas, etapas, marcas y clientes fieles',
    description:
      'Como un software para pañaleras controla las variantes por talla y etapa, organiza marcas, fideliza a las mamas y maneja los cambios de productos de bebe.',
    keywords: [
      'software para pañaleras',
      'sistema para pañaleria',
      'inventario por talla y etapa',
      'POS tienda de bebe',
      'fidelizacion pañaleria',
    ],
    date: '2026-12-17',
    updated: '2026-12-17',
    readingMinutes: 6,
    cover: '/images/logo_pegazo.png',
    excerpt:
      'En una pañaleria el surtido se mueve por talla, etapa y marca, y las clientas vuelven cada semana. Asi controlas cada variante y conviertes esa recompra en fidelidad.',
    intro:
      'Una pañaleria vive de un cliente que vuelve una y otra vez: el bebe crece, cambia de talla de pañal, pasa de etapa en la formula y necesita ropa nueva cada pocos meses. Ese flujo constante es una oportunidad enorme, pero tambien un reto de inventario, porque el mismo producto viene en varias tallas y etapas, y de varias marcas. En esta guia vemos como un software para pañaleras controla ese surtido y convierte la recompra en fidelidad.',
    sections: [
      {
        h2: 'Tallas y etapas: la variante que manda en una pañaleria',
        body: [
          'El pañal no es un producto, son varios: recien nacido, etapa 1, 2, 3 y asi. La formula infantil igual: etapa 1, etapa 2, de continuacion. Si manejas cada uno como "pañal" o "tarro" a secas, nunca sabes cual etapa se te agoto, y justo esa es la que la mama necesita hoy.',
          'Controlar por variante de talla y etapa es lo que te deja ver la realidad: cuanto te queda de cada etapa, cual se mueve mas rapido y cual pedir antes de quedar mal con la clienta que no puede esperar.',
        ],
      },
      {
        h2: 'Marcas: la clienta es fiel a una, no a cualquiera',
        body: [
          'En productos de bebe las mamas suelen casarse con una marca: la que no le brota al bebe, la formula que le cayo bien. Por eso organizar el surtido por marca no es un detalle, es parte del servicio: te deja responder rapido si tienes la marca exacta que la clienta pide y saber cual marca deja mas margen.',
          'Cuando el sistema organiza por marca y por variante al tiempo, puedes decir con seguridad "si, tengo esa referencia en etapa 2" sin ir a revisar la bodega, y eso construye confianza.',
        ],
      },
      {
        h2: 'Fidelizacion: el bebe crece, la clienta vuelve',
        body: [
          'Ningun negocio tiene una recompra tan natural como una pañaleria: la misma mama vuelve cada semana o cada quince dias durante años. Dejar pasar eso sin fidelizar es regalar plata. Un programa de sellos o descuentos por compras, y recordatorios, hacen que esa clienta te prefiera a ti y no a la pañaleria nueva del centro comercial.',
          'Guardar la ficha de cada clienta (que marca usa, que etapa va necesitando) te deja incluso anticiparte: avisarle cuando llegue la talla que sigue o la formula de continuacion que pronto va a pedir.',
        ],
        list: [
          'Ficha de cada clienta con sus compras y preferencias de marca.',
          'Sellos o descuentos por compras para premiar la recompra.',
          'Recordatorios por WhatsApp de promociones y novedades.',
          'Historial para anticipar la siguiente talla o etapa que va a necesitar.',
        ],
      },
      {
        h2: 'Cambios, devoluciones y fiado sin descuadres',
        body: [
          'En una pañaleria los cambios son frecuentes: le regalaron al bebe una talla que ya no le sirve, o una marca de pañal que le irrita. Procesar ese cambio devolviendo el producto al inventario en su talla y etapa correctas evita descuadres y deja contenta a la clienta.',
          'Y como muchas clientas son fijas, el fiado tambien aparece. Registrar ese credito asociado a la clienta, con recordatorio, mantiene la cercania sin que la plata se pierda. En Pegazo configuras tu negocio como pañaleria o tienda de bebe y manejas variantes, marcas y fidelizacion en un solo lugar. Puedes verlo en la pagina de software para pañaleria.',
        ],
      },
    ],
    faq: [
      {
        q: 'Como controlo los pañales y la formula por etapa?',
        a: 'Cada referencia maneja sus variantes por talla y etapa, con stock independiente para cada una. Asi sabes cuanto te queda de la etapa 1, 2 o 3 y pides a tiempo la que la clienta no puede dejar de comprar.',
      },
      {
        q: 'Puedo fidelizar a las mamas que vuelven cada semana?',
        a: 'Si. Pegazo incluye fidelizacion con sellos y promociones, y guarda la ficha de cada clienta con sus preferencias, para premiar la recompra y hasta anticipar la siguiente talla o etapa que va a necesitar.',
      },
      {
        q: 'Maneja cambios y devoluciones de productos de bebe?',
        a: 'Si. Procesas el cambio o la devolucion y el producto vuelve al inventario en su talla y etapa correctas, sin descuadrar tu stock ni tu caja, algo muy comun con los regalos de bebe.',
      },
    ],
  },
  {
    slug: 'software-para-tiendas-de-mascotas-petshop',
    solutions: [
      'software-para-tiendas-de-mascotas',
      'crm-para-negocios',
      'software-de-inventario',
    ],
    title: 'Software para tienda de mascotas: fideliza y vende mas',
    description:
      'Que debe tener un software para tienda de mascotas: venta de concentrado por peso, recordatorios de vacunas, fidelizacion y fiado. Guia para duenos de pet shop.',
    keywords: [
      'software para tienda de mascotas',
      'software para pet shop',
      'venta de concentrado por peso',
      'fidelizacion tienda de mascotas',
      'recordatorios de vacunas mascotas',
    ],
    date: '2026-12-17',
    updated: '2026-12-17',
    readingMinutes: 7,
    cover: '/images/logo_pegazo.png',
    excerpt:
      'En un pet shop el concentrado se vende a granel, las vacunas tienen fecha y el cliente vuelve si lo tratas bien. Asi ordenas todo para vender mas y no perder clientes.',
    intro:
      'Una tienda de mascotas no se maneja como una tienda cualquiera. Vendes concentrado por kilo sacado del bulto, accesorios de muchas marcas, y tienes clientes que vuelven cada mes por el mismo alimento de su perro o su gato. Si no controlas ni el peso, ni la rotacion, ni a quien le vendiste, se te escapa plata por todos lados. En esta guia te mostramos que debe resolver de verdad un software para tienda de mascotas, con ejemplos del dia a dia de un pet shop en Colombia.',
    sections: [
      {
        h2: 'Vender concentrado por peso sin descuadrar el bulto',
        body: [
          'El corazon de un pet shop es el alimento, y buena parte se vende a granel: un cliente lleva medio kilo, otro dos kilos, otro el bulto completo. Si lo registras siempre como unidad, nunca sabes cuanto te queda del bulto ni cuanto estas ganando por kilo. El software debe dejarte vender por kilo, libra o gramo con decimales, descontando del mismo bulto que abriste.',
          'Asi, cuando abres un bulto de 20 kilos, el sistema va bajando el stock a medida que lo vendes suelto, y te avisa cuando queda poco. Dejas de adivinar y empiezas a comprar con numeros reales.',
        ],
      },
      {
        h2: 'Vacunas y recordatorios: la excusa perfecta para que vuelvan',
        body: [
          'En una tienda de mascotas la fidelidad no es solo un descuento: es acordarte de la mascota del cliente. Si guardas que el perro de dona Marta se desparasita cada tres meses o que el gato necesita refuerzo de vacuna, puedes enviarle un recordatorio por WhatsApp justo cuando toca. Ese mensaje no solo cuida al animal: te trae al cliente de vuelta a tu tienda y no a la de la esquina.',
          'Un buen sistema guarda la ficha de cada mascota y su dueno, con las fechas importantes, y te deja programar avisos automaticos. No tienes que acordarte tu de nada: el software te lo recuerda y le recuerda al cliente.',
        ],
      },
      {
        h2: 'Fidelizacion que convierte la compra mensual en costumbre',
        body: [
          'Conseguir un cliente nuevo de pet shop cuesta; que vuelva cada mes por su concentrado es lo que sostiene el negocio. Por eso la fidelizacion aqui vale oro. Premiar al que vuelve con sellos, puntos o un descuento en la decima bolsa hace que te prefiera aunque el de al lado tenga el mismo precio.',
        ],
        list: [
          'Sellos o puntos por cada compra, canjeables por producto o servicio.',
          'Descuento especial en el alimento del cliente frecuente.',
          'Historial de compras para saber que marca y presentacion lleva cada quien.',
          'Promos dirigidas por WhatsApp a quienes hace rato no vuelven.',
          'Recordatorio automatico cuando se le esta por acabar el concentrado.',
        ],
      },
      {
        h2: 'Accesorios, marcas y servicios en el mismo mostrador',
        body: [
          'Ademas del alimento, un pet shop mueve collares, juguetes, arena, shampoo y muchas veces servicios como bano o guarderia. Organizar el inventario por marca y tipo te deja ver rapido que linea deja mas margen y cual solo ocupa vitrina. Y cobrar un bano junto con la bolsa de concentrado en la misma venta, sin brincar entre programas, te ahorra tiempo en caja.',
          'Controlar productos y servicios juntos tambien te da reportes reales: cuanto entra por alimento, cuanto por accesorios y cuanto por servicios, para decidir en que vale la pena crecer.',
        ],
      },
      {
        h2: 'Fiado y caja: que la confianza no se vuelva hueco',
        body: [
          'En el barrio es normal fiarle al cliente de siempre su bolsa de concentrado. El problema es cuando ese fiado vive en la memoria. Registrar cada credito a nombre del cliente, con recordatorios de las cuotas, hace que la confianza siga siendo buena sin que te descapitalices. Y al cierre del dia, una caja que cuadra sola te deja irte tranquilo en vez de buscar por que no da.',
        ],
      },
    ],
    faq: [
      {
        q: 'Puedo vender concentrado a granel por kilo o gramos?',
        a: 'Si. En Pegazo vendes por kilo, libra o gramo con decimales, descontando del mismo bulto. Asi siempre sabes cuanto te queda y cuanto ganas por kilo, sin cuentas a mano.',
      },
      {
        q: 'Me ayuda a recordar las vacunas y controles de las mascotas?',
        a: 'Si. Guardas la ficha de cada mascota con sus fechas y programas recordatorios por WhatsApp a los duenos, lo que cuida al animal y te trae de vuelta al cliente.',
      },
      {
        q: 'Sirve si ademas del alimento presto servicios como bano?',
        a: 'Si. Cobras productos y servicios en la misma venta, controlas el inventario por marca y ves en reportes cuanto deja cada linea de tu pet shop.',
      },
    ],
  },
  {
    slug: 'software-para-tiendas-de-tecnologia-y-celulares',
    solutions: [
      'software-para-tiendas-de-tecnologia',
      'software-de-inventario',
      'software-para-tienda-online',
    ],
    title: 'Software para tienda de tecnologia: IMEI, garantias y mas',
    description:
      'Guia del software para tienda de tecnologia: control de IMEI y garantias, cotizaciones, repuestos e inventario por marca y modelo para celulares y electronica.',
    keywords: [
      'software para tienda de tecnologia',
      'software para tienda de celulares',
      'control de IMEI y garantias',
      'cotizaciones de tecnologia',
      'inventario por marca y modelo',
    ],
    date: '2026-12-17',
    updated: '2026-12-17',
    readingMinutes: 7,
    cover: '/images/logo_pegazo.png',
    excerpt:
      'En tecnologia cada equipo tiene su IMEI, su garantia y su cotizacion. Asi controlas celulares, repuestos y accesorios sin perder un reclamo ni una venta.',
    intro:
      'Una tienda de tecnologia o de celulares vende cosas caras, con numero de serie, garantia y a veces repuestos. Un error aqui no es perder un paquete de arroz: es perder un equipo de cientos de miles de pesos o quedar mal en una garantia. Por eso el control tiene que ser mas fino que en una tienda comun. En esta guia te explicamos que debe hacer un software para tienda de tecnologia para que vendas con orden, respondas rapido una cotizacion y nunca te enredes con un reclamo de garantia.',
    sections: [
      {
        h2: 'Inventario por marca, modelo e IMEI',
        body: [
          'En electronica el mismo producto viene en varias marcas, capacidades y colores: el celular de 128 y el de 256, el negro y el azul. Si manejas todo como un solo item, nunca sabes que modelo exacto te queda. Controlar por marca y modelo es lo minimo, pero en celulares y equipos serializados necesitas mas: registrar el IMEI o el numero de serie de cada unidad.',
          'Guardar el IMEI te sirve para saber exactamente que equipo le vendiste a cada cliente, rastrear una garantia y evitar confusiones. Cuando alguien vuelve con un problema, buscas su serie y en segundos sabes cuando lo compro y en que condiciones.',
        ],
      },
      {
        h2: 'Cotizaciones que se vuelven venta',
        body: [
          'En tecnologia el cliente casi siempre pregunta primero: cuanto cuesta este portatil, que me das por este combo, me armas una cotizacion. Pasar esa cotizacion a mano, en un papel o un chat, es lento y se te pierde. El software debe dejarte armar una cotizacion con los productos y sus precios, enviarla por WhatsApp o correo, y convertirla en venta cuando el cliente aprueba, sin digitar todo otra vez.',
          'Esto acelera el cierre y te deja ver cuantas cotizaciones se te estan cayendo, para hacerles seguimiento en vez de perder esas ventas.',
        ],
      },
      {
        h2: 'Garantias y devoluciones sin descuadres',
        body: [
          'La garantia es parte del negocio en tecnologia, y manejarla mal cuesta clientes y plata. El sistema debe dejarte registrar la venta con su serie, y cuando llega un reclamo, procesar el cambio o la devolucion sin descuadrar el inventario ni la caja. Asi sabes que equipos entraron por garantia, cuales se cambiaron y cuales se enviaron al proveedor.',
        ],
        list: [
          'Venta asociada a IMEI o numero de serie de cada equipo.',
          'Registro de la garantia con su fecha y plazo.',
          'Cambios y devoluciones sin descuadrar stock ni caja.',
          'Historial por cliente para resolver un reclamo en segundos.',
          'Control de equipos enviados al proveedor por garantia.',
        ],
      },
      {
        h2: 'Repuestos y servicio tecnico',
        body: [
          'Muchas tiendas de celulares tambien venden repuestos y hacen reparaciones: pantallas, baterias, pines de carga. Manejar ese inventario de repuestos con su stock y poder cobrar la reparacion junto con el repuesto te deja ver cuanto deja el servicio tecnico aparte de la venta de equipos. Es una linea de ingreso que, bien controlada, sostiene el negocio en meses flojos.',
        ],
      },
      {
        h2: 'Vender en tienda y online con un solo inventario',
        body: [
          'El cliente de tecnologia investiga en internet antes de comprar. Tener una tienda online conectada al mismo inventario de tu local te deja vender por los dos canales sin cargar los productos dos veces y sin vender algo que ya no tienes. Lo que sale por la web baja del mismo stock del mostrador, y al reves.',
          'Asi tu catalogo siempre esta al dia y no quedas mal prometiendo un equipo que en realidad ya vendiste en la tienda fisica.',
        ],
      },
    ],
    faq: [
      {
        q: 'Puedo registrar el IMEI o numero de serie de cada equipo?',
        a: 'Si. Asocias cada venta a su IMEI o serie, lo que te permite rastrear garantias y saber exactamente que equipo le vendiste a cada cliente.',
      },
      {
        q: 'Sirve para pasar cotizaciones a mis clientes?',
        a: 'Si. Armas la cotizacion con sus productos y precios, la envias por WhatsApp o correo y la conviertes en venta al aprobarse, sin digitar todo otra vez.',
      },
      {
        q: 'Puedo manejar repuestos y reparaciones ademas de los equipos?',
        a: 'Si. Controlas el inventario de repuestos y cobras la reparacion junto con el repuesto, para ver cuanto deja tu servicio tecnico aparte de la venta.',
      },
    ],
  },
  {
    slug: 'software-para-distribuidoras-mayoristas',
    solutions: [
      'software-para-distribuidoras',
      'crm-para-negocios',
      'software-de-inventario',
    ],
    title: 'Software para distribuidoras: cartera, bodegas y B2B',
    description:
      'Que debe tener un software para distribuidoras: listas de precios mayoristas, cotizacion, venta a credito, rutas de entrega e inventario por bodega. Guia B2B.',
    keywords: [
      'software para distribuidoras',
      'software para mayoristas',
      'venta mayorista B2B',
      'cartera y credito distribuidora',
      'rutas de entrega distribuidora',
    ],
    date: '2026-12-17',
    updated: '2026-12-17',
    readingMinutes: 8,
    cover: '/images/logo_pegazo.png',
    excerpt:
      'Una distribuidora vive de volumen, credito y precios distintos por cliente. Asi controlas la cartera, el inventario por bodega y las entregas sin perder plata en el camino.',
    intro:
      'Una distribuidora no vende de a uno: vende por caja, por bulto y por volumen, a tenderos y negocios que pagan a credito. El reto no es vender, es cobrar a tiempo, darle a cada cliente su precio y despachar sin equivocarse. Cuando todo eso vive en cuadernos y cabezas, la cartera se desordena y la plata se queda en la calle. En esta guia te mostramos que debe resolver un software para distribuidoras para que crezcas en volumen sin perder el control del negocio mayorista.',
    sections: [
      {
        h2: 'Precios por cliente: mayorista no es lo mismo que minorista',
        body: [
          'En el negocio mayorista no todos pagan igual. El cliente que lleva cincuenta cajas merece otro precio que el que lleva cinco, y a veces manejas tarifas negociadas con cada negocio. Llevar eso de memoria es receta para cobrar mal y perder margen. El software debe manejar listas de precios por tipo de cliente, para que al armar el pedido salga el precio correcto sin que tengas que recordarlo.',
          'Asi proteges tu margen y evitas discusiones: cada cliente ve el precio que acordaste con el, de forma automatica.',
        ],
      },
      {
        h2: 'Cotizacion y pedidos B2B agiles',
        body: [
          'En B2B el cliente pide por catalogo y espera una cotizacion rapida. Un vendedor que tiene que armar el pedido a mano pierde tiempo y se equivoca. El sistema debe dejar armar pedidos grandes rapido, con los precios correctos de cada cliente, pasar una cotizacion y convertirla en venta al aprobarse.',
        ],
        list: [
          'Pedidos grandes armados en minutos, con el precio pactado de cada cliente.',
          'Cotizacion enviada por WhatsApp o correo, lista para aprobar.',
          'Conversion de la cotizacion en venta sin digitar todo otra vez.',
          'Control de que esta pendiente de despacho y que ya salio.',
          'Historial de compras de cada negocio para ofrecerle mas.',
        ],
      },
      {
        h2: 'Venta a credito y cartera bajo control',
        body: [
          'El credito es el oxigeno del negocio mayorista y, al mismo tiempo, su mayor riesgo. Vendes hoy y cobras en quince o treinta dias, y si no controlas quien te debe, cuanto y desde cuando, la plata se te queda afuera. Un buen software lleva cada venta a credito asociada al cliente, con su plazo, y te muestra la cartera por edades: quien esta al dia, quien va a vencer y quien ya se paso.',
          'Con recordatorios de cobro automaticos, recuperas cartera sin tener que perseguir a cada cliente. Ese control es la diferencia entre crecer con pedidos grandes o quebrar por plata que nunca entro.',
        ],
      },
      {
        h2: 'Inventario por bodega',
        body: [
          'Una distribuidora suele tener mas de una bodega o punto, y necesita saber que hay en cada una. Controlar el inventario por bodega te deja despachar desde donde conviene, evitar vender lo que no tienes y hacer traslados con su registro. Sin eso, prometes mercancia que esta en otra bodega o que ya se despacho, y quedas mal con el cliente.',
          'Ademas, con reportes de rotacion sabes que productos se mueven y cuales se quedan quietos ocupando espacio y plata.',
        ],
      },
      {
        h2: 'Rutas de entrega y despacho',
        body: [
          'En distribucion la venta no termina en la factura: termina cuando el producto llega. Organizar las entregas por ruta, saber que pedidos van para cada zona y en que estado va cada despacho te evita el caos de camiones mal cargados y clientes esperando. Cuando el reparto esta ordenado, entregas mas en menos vueltas y gastas menos en combustible y tiempo.',
        ],
      },
      {
        h2: 'Reportes para decidir con numeros',
        body: [
          'Al final, lo que hace crecer una distribuidora es saber que clientes y que productos mueven el negocio. Reportes de ventas, rotacion y cartera te dicen a quien conviene darle mas credito, que linea impulsar y que producto dejar de pedir. Dejas de decidir por intuicion y empiezas a decidir con datos reales.',
        ],
      },
    ],
    faq: [
      {
        q: 'Puedo manejar precios distintos para cada cliente mayorista?',
        a: 'Si. Manejas listas de precios por tipo de cliente, de modo que al armar el pedido sale el precio pactado con cada negocio, sin recordarlo de memoria.',
      },
      {
        q: 'Como controlo la cartera de mis clientes a credito?',
        a: 'Cada venta a credito queda asociada al cliente con su plazo, y ves la cartera por edades con recordatorios de cobro, para recuperar la plata sin perseguir a nadie.',
      },
      {
        q: 'Sirve para manejar varias bodegas y las entregas?',
        a: 'Si. Controlas el inventario por bodega y organizas los despachos por ruta, para despachar desde donde conviene y entregar mas en menos vueltas.',
      },
    ],
  },
  {
    slug: 'software-para-floristerias',
    solutions: [
      'software-para-floristerias',
      'crm-para-negocios',
      'software-punto-de-venta',
    ],
    title: 'Software para floristerias: pedidos, eventos y domicilios',
    description:
      'Que debe tener un software para floristerias: cotizacion de arreglos, pedidos para eventos, domicilios a tiempo e inventario de flores. Guia para fechas pico.',
    keywords: [
      'software para floristerias',
      'cotizacion de arreglos florales',
      'pedidos para eventos floristeria',
      'domicilios de flores',
      'inventario de flores',
    ],
    date: '2026-12-17',
    updated: '2026-12-17',
    readingMinutes: 6,
    cover: '/images/logo_pegazo.png',
    excerpt:
      'En una floristeria el pedido de hoy se entrega manana y en fechas pico todo se junta. Asi cotizas arreglos, organizas eventos y entregas a tiempo sin quedar mal.',
    intro:
      'Una floristeria no vende un producto de estante: vende un arreglo que arma a pedido, muchas veces para una fecha exacta y con domicilio. Un ramo que llega tarde a un cumpleanos o un centro de mesa que no esta listo para una boda es un cliente perdido y una mala resena. Y en fechas como amor y amistad, el dia de la madre o diciembre, todo se multiplica. En esta guia te mostramos que debe resolver un software para floristerias para que ningun pedido se pierda y cada domicilio llegue a tiempo.',
    sections: [
      {
        h2: 'Cotizar arreglos sin perder margen',
        body: [
          'Cada arreglo es distinto: unas rosas, un follaje, una base, un trabajo de armado. Cotizar eso a ojo hace que a veces regales el trabajo. El software debe dejarte armar el arreglo con sus componentes y su precio, enviar la cotizacion al cliente por WhatsApp y convertirla en pedido cuando la aprueba. Asi cobras lo justo por cada diseno y no pierdes la mano de obra.',
          'Guardar las cotizaciones tambien te deja repetir un arreglo que gusto y hacerle seguimiento a las que todavia no se cierran.',
        ],
      },
      {
        h2: 'Pedidos para eventos y fechas exactas',
        body: [
          'Lo que hace especial a una floristeria es que el pedido tiene fecha y hora de entrega. Para una boda, un grado o un funeral, no hay segunda oportunidad. El sistema debe dejarte registrar cada pedido con su fecha de entrega, el mensaje de la tarjeta y los datos de quien recibe, para que todo el equipo sepa que hay que entregar y cuando.',
        ],
        list: [
          'Pedido con fecha y hora exacta de entrega.',
          'Datos de quien recibe y direccion del domicilio.',
          'Mensaje de la tarjeta guardado con el pedido.',
          'Abono para separar y saldo pendiente claro.',
          'Agenda del dia para ver todo lo que sale hoy.',
        ],
      },
      {
        h2: 'Domicilios que llegan a tiempo',
        body: [
          'Buena parte de las ventas de una floristeria se entregan a domicilio, y ahi se juega la reputacion. Organizar las entregas del dia, saber que pedidos van para cada zona y marcar cual ya se entrego te evita el desorden de mensajeros perdidos y clientes llamando a preguntar. Cuando el reparto esta ordenado, entregas mas y quedas bien.',
          'Avisar al cliente cuando su pedido va en camino o ya fue entregado suma puntos y evita reclamos.',
        ],
      },
      {
        h2: 'Inventario de flores, materas y accesorios',
        body: [
          'La flor es producto perecedero: lo que no se usa, se pierde. Controlar el inventario de flores, follajes, materas y accesorios te ayuda a comprar segun lo que de verdad vas a necesitar, sobre todo antes de una fecha pico. Saber que tienes y que se te esta dañando cuida un margen que es fragil por naturaleza.',
        ],
      },
      {
        h2: 'Caja y clientes para las fechas de alta demanda',
        body: [
          'En amor y amistad o el dia de la madre, una floristeria hace en pocos dias lo de varias semanas. Una caja que cuadra sola y un cobro rapido en el mostrador te dejan atender la fila sin estres. Y guardar a tus clientes con sus fechas importantes te permite recordarles el proximo aniversario o cumpleanos, para que te vuelvan a comprar sin que tengas que perseguirlos.',
        ],
      },
    ],
    faq: [
      {
        q: 'Puedo cotizar arreglos a la medida y luego cobrarlos?',
        a: 'Si. Armas el arreglo con sus componentes y su precio, envias la cotizacion por WhatsApp y la conviertes en pedido al aprobarse, para no regalar la mano de obra.',
      },
      {
        q: 'Sirve para pedidos de eventos con fecha y hora de entrega?',
        a: 'Si. Cada pedido queda con su fecha y hora de entrega, el mensaje de la tarjeta y los datos de quien recibe, para que el equipo sepa que entregar y cuando.',
      },
      {
        q: 'Me ayuda a organizar los domicilios en fechas de alta demanda?',
        a: 'Si. Organizas las entregas del dia por zona, marcas las que ya salieron y avisas al cliente, para que ningun pedido se pierda en una fecha pico.',
      },
    ],
  },
  {
    slug: 'software-para-gimnasios-membresias',
    solutions: [
      'software-para-gimnasios',
      'crm-para-negocios',
      'software-de-facturacion',
    ],
    title: 'Software para gimnasios: controla membresias sin perder plata',
    description:
      'Un gimnasio vive de sus membresias. Controla vencimientos, acceso, reservas de clases y cobros recurrentes con un software para gimnasios en Colombia.',
    keywords: [
      'software para gimnasios',
      'control de membresias gimnasio',
      'software fitness Colombia',
      'control de acceso gimnasio',
      'cobros recurrentes gimnasio',
    ],
    date: '2026-12-17',
    updated: '2026-12-17',
    readingMinutes: 7,
    cover: '/images/logo_pegazo.png',
    excerpt:
      'En un gimnasio la plata no se pierde en la venta, se pierde en la mensualidad que vencio y nadie renovo. Asi controlas membresias, acceso y clases en un solo lugar.',
    intro:
      'Un gimnasio no vende productos sueltos: vende permanencia. Tu ingreso depende de cuantos socios estan al dia, cuantos estan por vencerse y cuantos ya se enfriaron sin que nadie los llamara. Cuando ese control vive en una libreta o en la memoria del de la recepcion, cada mes se escapan renovaciones que ni siquiera sabes que perdiste. En esta guia te mostramos como un software para gimnasios te devuelve ese control: quien entra, quien debe y quien esta a punto de irse.',
    sections: [
      {
        h2: 'La membresia es tu negocio, no un dato mas',
        body: [
          'En un gimnasio el producto es la permanencia del socio. Por eso lo primero que debe resolver el software es el estado de cada membresia: quien esta al dia, a quien le quedan pocos dias y quien ya se vencio. Ese tablero, visto cada manana, es la diferencia entre renovar a tiempo y despedirte de un socio sin darte cuenta.',
          'Manejar planes distintos tambien es clave: mensualidad, trimestre, pase por dia, plan de pareja o estudiante. Cada uno con su precio y su vigencia, para que la recepcion cobre bien sin preguntarte a ti por cada caso.',
        ],
      },
      {
        h2: 'Control de acceso: que solo entre quien esta al dia',
        body: [
          'La fuga mas silenciosa de un gimnasio es el socio que sigue entrando con la mensualidad vencida. Un buen sistema cruza el acceso con el estado de la membresia: al llegar el socio, sabes en el acto si esta al dia o si debe renovar, sin discusiones en la puerta.',
          'Esto no es para cerrarle la reja a nadie, es para que la renovacion sea una conversacion natural en recepcion en vez de un reclamo a fin de mes. Y de paso, el registro de entradas te dice a que horas se llena y quien dejo de venir.',
        ],
      },
      {
        h2: 'Recordatorios de vencimiento: renovar sin perseguir',
        body: [
          'La mayoria de los socios no se van enojados, se van porque se les paso renovar y nadie les recordo. Un aviso automatico por WhatsApp unos dias antes de vencer recupera esas mensualidades sin que tu estes pendiente de una lista.',
          'El recordatorio sale solo, antes del vencimiento y cuando ya se paso, con el mensaje y el link para renovar. Asi la renovacion deja de depender de que alguien se acuerde de llamar.',
        ],
      },
      {
        h2: 'Reservas de clases y cupos sin sobreventa',
        body: [
          'Si tu gimnasio tiene clases dirigidas (spinning, funcional, rumba), el cupo es parte del servicio. El software debe dejar que el socio reserve su lugar y que tu veas la ocupacion de cada clase, para no quedar con el salon lleno ni vacio.',
          'Con las reservas ordenadas sabes que clase llena y cual no vale la pena mantener, y le das al instructor su lista del dia sin papeles.',
        ],
        list: [
          'Cupos por clase y horario, sin sobreventa.',
          'Reserva del socio desde su celular.',
          'Lista de asistentes por clase para el instructor.',
          'Historial de asistencia de cada socio.',
          'Clases con costo extra o incluidas en el plan.',
        ],
      },
      {
        h2: 'Cobros, productos y la plata del dia',
        body: [
          'Ademas de las mensualidades, un gimnasio vende suplementos, bebidas, ropa y a veces entrenamiento personalizado. El sistema debe cobrar todo eso en la misma caja y cuadrar el efectivo al cierre, para que el ingreso de productos no se mezcle con el de las membresias en tu cabeza.',
          'Con el cobro y los productos conectados al inventario, sabes cuanto entra por mensualidades, cuanto por la tienda y cual es tu recaudo real del mes.',
        ],
      },
      {
        h2: 'Que se adapte al gimnasio, no al reves',
        body: [
          'El detalle que marca la diferencia es que el software hable tu idioma: socio, plan, renovacion, clase, instructor. Un sistema generico de tienda te obliga a inventar como registrar una mensualidad; uno pensado para gimnasios lo trae listo. En Pegazo configuras tu tipo de negocio y solo ves lo que un gimnasio necesita, sin pantallas de otro rubro que nunca usarias.',
        ],
      },
    ],
    faq: [
      {
        q: 'Como controlo las membresias vencidas sin estar revisando una lista?',
        a: 'El sistema marca el estado de cada membresia (al dia, por vencer o vencida) y envia recordatorios automaticos por WhatsApp antes y despues del vencimiento. Asi la renovacion llega sola, sin que tengas que perseguir a nadie.',
      },
      {
        q: 'Puedo manejar planes distintos: mensualidad, pase por dia, plan de pareja?',
        a: 'Si. Defines los planes que quieras con su precio y su vigencia (mensual, trimestral, pase por dia, pareja o estudiante), y en recepcion se cobra cada uno sin confusiones.',
      },
      {
        q: 'Sirve para manejar reservas de clases dirigidas?',
        a: 'Si. Manejas los cupos de cada clase, el socio reserva su lugar y el instructor ve su lista del dia. Asi no hay sobreventa ni salones vacios.',
      },
    ],
  },
  {
    slug: 'software-para-veterinarias-y-clinicas',
    solutions: [
      'software-para-veterinarias',
      'crm-para-negocios',
      'software-de-inventario',
    ],
    title: 'Software para veterinarias: historia clinica, citas y vacunas',
    description:
      'Que debe tener un software para veterinarias: historia clinica por mascota, agenda por especialista, recordatorios de vacunas y venta de productos y servicios.',
    keywords: [
      'software para veterinarias',
      'historia clinica veterinaria',
      'agenda para clinica veterinaria',
      'recordatorio de vacunas mascotas',
      'sistema para veterinaria Colombia',
    ],
    date: '2026-12-17',
    updated: '2026-12-17',
    readingMinutes: 7,
    cover: '/images/logo_pegazo.png',
    excerpt:
      'En una veterinaria cada paciente tiene cuatro patas y una historia que no puede vivir en papelitos. Asi ordenas fichas, citas, vacunas y ventas en un solo lugar.',
    intro:
      'Una veterinaria no se maneja como una tienda ni como un consultorio comun: aqui el cliente que paga es el dueno, pero el paciente es la mascota, y lo que vale oro es su historia. Que vacunas tiene, que tratamiento le quedo pendiente, a que es alergica, cuando toca el proximo control. Cuando todo eso vive en carpetas o en la memoria del doctor, un cambio de turno o una carpeta traspapelada se vuelve un riesgo para el animal y un cliente perdido para ti. En esta guia te mostramos que debe resolver un software para veterinarias de verdad.',
    sections: [
      {
        h2: 'La historia clinica: el corazon de la veterinaria',
        body: [
          'Cada mascota necesita su propia ficha: especie, raza, edad, peso y, sobre todo, su historial de atenciones. Que consulta tuvo, que diagnostico, que medicamento se le formulo y que quedo pendiente. Tener eso a la mano hace que cualquier veterinario del equipo atienda bien, aunque no haya sido quien la vio la vez pasada.',
          'A diferencia de un comercio, aqui no basta con saber quien compro: necesitas saber que paso con el paciente. Una historia clinica ordenada evita repetir examenes, detecta a tiempo lo que se complica y le da al dueno la confianza de que su mascota esta en buenas manos.',
        ],
      },
      {
        h2: 'Dueno y mascota: dos fichas que van juntas',
        body: [
          'En la veterinaria un mismo dueno puede traer dos perros y un gato, y una misma mascota puede tener varios responsables. El sistema debe relacionar al dueno con sus mascotas sin enredarse: cobras y facturas al dueno, pero la historia clinica es del animal.',
          'Asi, cuando llama la senora preguntando por el tratamiento de su gato, encuentras la mascota correcta en segundos, con su historial y los datos de contacto de quien responde por ella.',
        ],
      },
      {
        h2: 'Agenda por especialista y menos citas perdidas',
        body: [
          'Una veterinaria puede tener consulta general, cirugia, peluqueria y hasta guarderia. Cada servicio ocupa tiempo y a veces a un profesional distinto. La agenda debe organizarse por especialista para que no se crucen las citas ni quede el quirofano pedido dos veces.',
          'Y como el dueno a veces olvida la cita, un recordatorio automatico baja las inasistencias y mantiene la agenda llena.',
        ],
        list: [
          'Agenda separada por veterinario o servicio.',
          'Citas de consulta, vacunacion, cirugia o peluqueria.',
          'Recordatorio de la cita por WhatsApp al dueno.',
          'Vista del dia para saber quien atiende que.',
          'Reprogramacion sin perder el historial de la mascota.',
        ],
      },
      {
        h2: 'Recordatorios de vacunas y controles: ingreso que vuelve',
        body: [
          'La vacunacion y los controles son un ingreso que se repite, pero solo si alguien recuerda la fecha. El software debe avisar solo al dueno cuando se acerca la proxima vacuna o desparasitacion, para que la mascota regrese y tu no pierdas ese retorno.',
          'Ese recordatorio, ademas de traer al cliente, cuida la salud del paciente: un refuerzo a tiempo evita problemas mayores. Es fidelizacion y servicio al mismo tiempo.',
        ],
      },
      {
        h2: 'Productos, servicios e inventario en la misma venta',
        body: [
          'En una veterinaria se cobra la consulta, pero tambien el concentrado, el antipulgas, el shampoo y el bano. Todo eso debe ir en una sola cuenta del dueno, y lo que es producto debe descontar del inventario con alerta de agotados, porque un medicamento vencido o agotado es plata perdida y un riesgo.',
          'Con los servicios y los productos conectados, sabes cuanto entra por consultas y cuanto por la tienda, y controlas los medicamentos con sus existencias al dia.',
        ],
      },
      {
        h2: 'Un sistema con vocabulario de veterinaria',
        body: [
          'Lo que hace facil el dia a dia es que el software hable como tu: paciente, dueno, especie, vacuna, historia clinica. Un programa pensado para una tienda te obliga a meter la mascota como si fuera un producto. En Pegazo configuras tu negocio como veterinaria y solo ves lo que necesitas, con la ficha del paciente y su historial en el centro.',
        ],
      },
    ],
    faq: [
      {
        q: 'Puedo llevar la historia clinica de cada mascota?',
        a: 'Si. Cada mascota tiene su ficha con especie, raza, peso e historial de atenciones: consultas, diagnosticos, medicamentos y pendientes. Cualquier veterinario del equipo la consulta cuando la necesita.',
      },
      {
        q: 'Como relaciono a un dueno con varias mascotas?',
        a: 'El dueno es el cliente al que cobras y facturas, y cada una de sus mascotas tiene su propia historia clinica asociada. Asi encuentras rapido el paciente correcto sin mezclar los historiales.',
      },
      {
        q: 'El sistema recuerda las vacunas y los controles?',
        a: 'Si. Puedes programar avisos automaticos por WhatsApp para que al dueno le llegue el recordatorio de la proxima vacuna, desparasitacion o control, lo que hace que la mascota regrese a tiempo.',
      },
    ],
  },
  {
    slug: 'software-para-talleres-mecanicos-ordenes',
    solutions: [
      'software-para-talleres-mecanicos',
      'software-de-inventario',
      'crm-para-negocios',
    ],
    title: 'Software para talleres mecanicos: ordenes de trabajo y repuestos',
    description:
      'Que resuelve un software para talleres mecanicos: orden de trabajo por vehiculo, repuestos y mano de obra, cotizaciones, historial del carro y cartera.',
    keywords: [
      'software para talleres mecanicos',
      'orden de trabajo taller',
      'control de repuestos taller',
      'sistema para taller automotriz',
      'cotizaciones taller mecanico',
    ],
    date: '2026-12-17',
    updated: '2026-12-17',
    readingMinutes: 7,
    cover: '/images/logo_pegazo.png',
    excerpt:
      'En un taller la plata se escapa en el repuesto que no se cobro y en la mano de obra que nadie anoto. La orden de trabajo bien llevada es la que cuadra tu dia.',
    intro:
      'Un taller mecanico no vende productos de vitrina: vende trabajo sobre un vehiculo. Cada carro que entra es un caso distinto, con su diagnostico, sus repuestos y las horas de mano de obra. Cuando eso se maneja con un cuaderno engrasado y la memoria del mecanico, pasa lo de siempre: repuestos que se montan y nunca se cobran, mano de obra regalada y clientes que discuten la cuenta porque no entienden que pagan. En esta guia te mostramos como la orden de trabajo ordena todo eso y le devuelve el margen a tu taller.',
    sections: [
      {
        h2: 'La orden de trabajo: el centro de todo',
        body: [
          'En un taller la unidad de trabajo no es la venta, es la orden: un documento por vehiculo donde queda el diagnostico, los repuestos que se van montando y la mano de obra. Mientras el carro esta en el taller, esa orden va creciendo, y al entregar se convierte en la cuenta clara que el cliente entiende y paga sin pelear.',
          'Lo clave es que todo lo que entra al vehiculo quede en la orden en el momento, no despues. El repuesto que se monta y no se anota es plata perdida, y la hora de trabajo que nadie registro es margen regalado.',
        ],
      },
      {
        h2: 'Repuestos y mano de obra en una sola cuenta',
        body: [
          'En el taller cobras dos cosas que se mezclan: partes y trabajo. El software debe sumar en la misma orden los repuestos (con su precio y su descuento del inventario) y la mano de obra por servicio, para que al final sepas cuanto dejo el repuesto y cuanto el trabajo.',
          'Separar esos dos numeros te dice la verdad de tu negocio: a veces el margen esta en las partes, a veces en la mano de obra. Sin esa claridad, cobras a ojo y pierdes.',
        ],
      },
      {
        h2: 'Cotizacion que se vuelve orden al aprobar',
        body: [
          'Casi ningun arreglo arranca sin un visto bueno. Lo ideal es pasar una cotizacion con los repuestos y la mano de obra estimados, y que al cliente aprobarla se convierta en orden de trabajo sin volver a digitar nada.',
          'Esto evita el malentendido mas comun del taller: que el cliente reciba una cuenta mayor a lo que creia. Si aprobo una cotizacion, sabe a que atenerse, y tu tienes el respaldo de lo que autorizo.',
        ],
        list: [
          'Cotizacion con repuestos y mano de obra estimados.',
          'Aprobacion del cliente antes de empezar.',
          'Conversion a orden de trabajo en un clic.',
          'Ajuste de la orden si aparece algo nuevo en el diagnostico.',
          'Entrega con la cuenta detallada y clara.',
        ],
      },
      {
        h2: 'Historial por vehiculo: el carro que vuelve',
        body: [
          'En un taller el cliente fiel es un carro que regresa. Guardar el historial por vehiculo (placa, modelo y lo que se le ha hecho) te deja ver de un vistazo que mantenimientos lleva, cuando toca el proximo y que se reparo la vez pasada.',
          'Ese historial sirve para dos cosas: atender mejor y vender mas. Puedes avisarle al cliente que ya toca cambio de aceite o revision, y traerlo de vuelta sin esperar a que algo se dane.',
        ],
      },
      {
        h2: 'Inventario de repuestos y cartera bajo control',
        body: [
          'El repuesto es plata quieta en un estante. El sistema debe llevar el stock de partes con alertas de agotados, para que no frenes un trabajo por falta de un filtro ni acumules lo que no rota. Y como en el taller a veces se fia o se maneja flota con pago a credito, controlar la cartera (quien debe, cuanto y desde cuando) evita que el trabajo hecho se quede sin cobrar.',
          'Con el inventario y la cartera conectados a las ordenes, sabes que repuesto reponer y que cliente esta pendiente de pagar, sin cuentas a mano.',
        ],
      },
    ],
    faq: [
      {
        q: 'Puedo manejar una orden de trabajo por cada vehiculo?',
        a: 'Si. Creas una orden por vehiculo con su diagnostico, y le vas sumando los repuestos y la mano de obra mientras esta en el taller. Al entregar, esa orden es la cuenta detallada que el cliente paga.',
      },
      {
        q: 'Como evito regalar repuestos o mano de obra?',
        a: 'Registrando todo en la orden en el momento en que entra al vehiculo. El sistema suma repuestos y mano de obra por separado, asi sabes cuanto deja cada uno y no se te escapa nada al cobrar.',
      },
      {
        q: 'El cliente puede aprobar una cotizacion antes del arreglo?',
        a: 'Si. Pasas una cotizacion con los repuestos y la mano de obra estimados, y cuando el cliente la aprueba se convierte en orden de trabajo sin volver a digitar, con el respaldo de lo que autorizo.',
      },
    ],
  },
  {
    slug: 'software-para-lavaderos-de-autos-turnos',
    solutions: [
      'software-para-lavaderos-de-autos',
      'software-punto-de-venta',
      'crm-para-negocios',
    ],
    title: 'Software para lavaderos de autos: turnos, comisiones y caja',
    description:
      'Como ordenar un lavadero de autos con software: turnos por lavador, comisiones automaticas, combos de servicio, fidelizacion y cierre de caja en Colombia.',
    keywords: [
      'software para lavaderos de autos',
      'turnos lavado de carros',
      'comisiones por lavador',
      'sistema para autolavado',
      'POS para lavadero Colombia',
    ],
    date: '2026-12-17',
    updated: '2026-12-17',
    readingMinutes: 6,
    cover: '/images/logo_pegazo.png',
    excerpt:
      'En un lavadero el dia se mueve por turnos y comisiones. Repartir bien los carros y pagar justo a cada lavador, sin cuentas a mano, es lo que mantiene el negocio en paz.',
    intro:
      'Un lavadero de autos vive de dos cosas que una tienda no tiene: el turno y la comision. Los carros llegan en oleadas, hay que repartirlos de forma justa entre los lavadores, y al final del dia cada uno quiere su parte. Cuando eso se lleva con rayas en una hoja, aparecen los problemas: discusiones sobre a quien le tocaba, comisiones calculadas a ojo y una caja que no cuadra. En esta guia te mostramos como un software para lavaderos pone orden en el turno, la comision y la plata del dia.',
    sections: [
      {
        h2: 'El turno: repartir los carros sin peleas',
        body: [
          'En un lavadero lo primero que genera roce es el reparto. Quien recibe el proximo carro, a quien le toco el que deja mas propina, quien lleva mas y quien menos. Un sistema que asigna cada trabajo a un lavador y lleva la cuenta del dia quita esa discusion: la fila de turnos es clara y cada quien ve lo que le correspondio.',
          'Asignar el trabajo a quien lo hizo no es solo para el ambiente del equipo: es la base para calcular bien la comision y para saber quien rinde mas.',
        ],
      },
      {
        h2: 'Comisiones automaticas: pagar justo y rapido',
        body: [
          'La comision es la forma de pago estandar en los lavaderos, y calcularla a mano al final del dia o de la quincena es lento y da pie a reclamos. El software debe registrar quien hizo cada lavado y calcular su comision solo, segun el servicio, para que pagar sea abrir un reporte y no armar una hoja de calculo.',
          'Ademas te da claridad de negocio: que lavador produce mas, que servicios dejan mejor comision y como va cada uno en el periodo, sin tener que confiar en la memoria.',
        ],
      },
      {
        h2: 'Servicios y combos con su precio claro',
        body: [
          'Un lavadero no solo lava: encera, poliche, aspira, lava motor, hace lujo completo. Cada servicio tiene su precio y su comision, y los combos ayudan a vender mas en una sola pasada. El sistema debe tener ese menu listo para cobrar rapido y sin dudar el precio.',
        ],
        list: [
          'Lavado basico, por dentro y por fuera.',
          'Encerado, polichado y lavado de motor.',
          'Combos y paquetes con precio cerrado.',
          'Servicios adicionales segun el vehiculo (moto, carro, camioneta).',
          'Precio y comision definidos por servicio.',
        ],
      },
      {
        h2: 'Cobro rapido y caja que cuadra sola',
        body: [
          'Entre carros que entran y salen, la caja de un lavadero se mueve todo el dia en efectivo, transferencia y tarjeta. El software debe cobrar en segundos y, al cerrar el turno, cuadrar lo recaudado contra lo vendido de forma automatica, para que no te quedes en la noche buscando por que no da la cuenta.',
          'Con la caja cuadrada y las comisiones calculadas, el cierre del dia deja de ser el momento tenso del lavadero.',
        ],
      },
      {
        h2: 'Fidelizacion: que el carro vuelva cada semana',
        body: [
          'El cliente de un lavadero es de los mas fieles si lo cuidas: la mayoria lava con cierta frecuencia. Un programa de sellos o descuentos por visitas hace que elija siempre tu lavadero y no el de la esquina. En Pegazo puedes configurar la fidelizacion por visitas con descuentos, incluida, para que premiar al cliente frecuente no dependa de que alguien lleve la cuenta a mano.',
        ],
      },
    ],
    faq: [
      {
        q: 'Como calculo las comisiones de cada lavador?',
        a: 'El sistema registra quien hizo cada lavado y calcula su comision automaticamente segun el servicio. Al final del turno o de la quincena abres un reporte por lavador y pagas sin cuentas a mano.',
      },
      {
        q: 'Puedo repartir los turnos entre los lavadores?',
        a: 'Si. Asignas cada trabajo a un lavador y el sistema lleva la cuenta del dia, lo que evita las discusiones sobre a quien le tocaba cada carro y sirve de base para la comision.',
      },
      {
        q: 'Sirve para manejar combos de servicio?',
        a: 'Si. Armas los servicios y combos (lavado, encerado, polichado, lavado de motor) con su precio y su comision, para cobrar rapido sin dudar el valor.',
      },
    ],
  },
  {
    slug: 'software-para-lavanderias-ordenes',
    solutions: [
      'software-para-lavanderias',
      'crm-para-negocios',
      'software-punto-de-venta',
    ],
    title: 'Software para lavanderias: ordenes, estados y avisos al cliente',
    description:
      'Como manejar una lavanderia con software: orden por cliente, estados de la prenda, avisos por WhatsApp, cobro por kilo o por prenda y control de insumos.',
    keywords: [
      'software para lavanderias',
      'ordenes de lavanderia',
      'lavado por kilo',
      'sistema para lavanderia Colombia',
      'avisos al cliente lavanderia',
    ],
    date: '2026-12-17',
    updated: '2026-12-17',
    readingMinutes: 6,
    cover: '/images/logo_pegazo.png',
    excerpt:
      'En una lavanderia el cliente te confia su ropa y espera que este lista y completa. La orden bien llevada es lo que evita el reclamo y la prenda perdida.',
    intro:
      'Una lavanderia no vende un producto que se lleva en el momento: recibe algo ajeno, lo procesa y lo devuelve. Entre lo que entra en la manana y lo que se entrega en la tarde, pasan decenas de prendas de clientes distintos, y basta una confusion para que se pierda una camisa, se entregue incompleto o el cliente llegue antes de tiempo. Cuando todo eso se anota en un cuaderno, el reclamo es cuestion de dias. En esta guia te mostramos como la orden de lavanderia, con sus estados y avisos, mantiene cada prenda bajo control y al cliente tranquilo.',
    sections: [
      {
        h2: 'La orden por cliente: cada prenda con dueno',
        body: [
          'Lo primero en una lavanderia es que nada entre sin quedar a nombre de alguien. Cada orden registra de quien es la ropa, que prendas o que paquete se recibio y que servicio lleva (lavado, secado, planchado, lavado en seco). Asi, cuando el cliente vuelve, encuentras su orden en segundos y sabes exactamente que dejo.',
          'A diferencia de una tienda, aqui el inventario es prestado: estas cuidando algo que no es tuyo. Una orden clara es lo que evita el "yo deje tres camisas y me entregan dos" y protege tu reputacion.',
        ],
      },
      {
        h2: 'Estados de la orden: donde va cada ropa',
        body: [
          'En una lavanderia la pregunta constante es "ya esta lista?". Manejar estados por orden (recibido, en proceso, listo, entregado) responde esa pregunta sin que nadie tenga que ir a revisar al fondo. Tu equipo sabe que falta y el cliente sabe que esperar.',
          'Ese control tambien ordena la entrega: lo que esta listo se entrega, lo que falta se trabaja, y nada se queda olvidado en una canasta.',
        ],
        list: [
          'Recibido: la ropa entro y quedo registrada.',
          'En proceso: esta en lavado, secado o planchado.',
          'Listo: terminado y empacado para entregar.',
          'Entregado: el cliente ya la recogio y pago.',
          'Pendiente de pago: entregado pero con saldo por cobrar.',
        ],
      },
      {
        h2: 'Avisos por WhatsApp: menos reclamos y menos acumulacion',
        body: [
          'El aviso de "su ropa esta lista" por WhatsApp cambia la lavanderia por dos razones: el cliente no llega antes de tiempo ni se queja de la demora, y la ropa terminada no se acumula en el local esperando a que alguien la recoja.',
          'Que el aviso salga solo al pasar la orden a "listo" ahorra llamadas y hace ver tu negocio mas serio. El cliente siente que lo tienen al tanto, no que tiene que estar pendiente.',
        ],
      },
      {
        h2: 'Cobro por kilo o por prenda, como tu trabajas',
        body: [
          'Las lavanderias cobran de formas distintas: por kilo la ropa de lavado comun, por prenda el planchado o el lavado en seco de un vestido o un saco. El software debe manejar las dos modalidades en la misma orden, para que cobres como de verdad trabajas y no fuerces todo a un solo esquema.',
          'Poder mezclar kilo y prenda en una misma orden es lo que hace que el cobro sea exacto y el cliente lo entienda.',
        ],
      },
      {
        h2: 'Control de insumos y cuentas del dia',
        body: [
          'El detergente, el suavizante y los suministros son costo directo que se va sin que lo notes. Llevar el inventario de insumos con alertas te dice cuando reponer y cuanto te cuesta en realidad cada lavado. Y al cierre, saber cuantas ordenes entraron, cuantas se entregaron y cuanto se recaudo te da la foto real del dia.',
          'Con los insumos y las ordenes conectados, controlas el costo y el ingreso de la lavanderia en el mismo lugar, sin cuadernos sueltos.',
        ],
      },
    ],
    faq: [
      {
        q: 'Como se que ropa es de cada cliente?',
        a: 'Cada orden queda a nombre del cliente con el detalle de las prendas o el paquete recibido y el servicio que lleva. Asi encuentras su ropa en segundos y evitas confusiones o prendas perdidas.',
      },
      {
        q: 'El cliente sabe cuando su ropa esta lista?',
        a: 'Si. Manejas estados por orden (recibido, en proceso, listo, entregado) y puedes enviar un aviso automatico por WhatsApp cuando pasa a listo, lo que reduce reclamos y acumulacion en el local.',
      },
      {
        q: 'Puedo cobrar por kilo y por prenda al mismo tiempo?',
        a: 'Si. El sistema maneja las dos modalidades en la misma orden: por kilo el lavado comun y por prenda el planchado o el lavado en seco, para cobrar como realmente trabajas.',
      },
    ],
  },
  {
    slug: 'software-para-parqueaderos-control-de-ingresos',
    solutions: [
      'software-para-parqueaderos',
      'software-punto-de-venta',
      'software-contable',
    ],
    title:
      'Software para parqueaderos: controla ingresos, tiempo y mensualidades',
    description:
      'Un software para parqueaderos registra entradas y salidas, cobra por tiempo y maneja mensualidades. Aprende a controlar el recaudo de tu parqueadero en Colombia sin tiquetes perdidos ni caja descuadrada.',
    keywords: [
      'software para parqueaderos',
      'control de ingresos parqueadero',
      'cobro por tiempo parqueadero',
      'mensualidades parqueadero',
      'sistema para parqueadero Colombia',
    ],
    date: '2026-12-17',
    updated: '2026-12-17',
    readingMinutes: 7,
    cover: '/images/logo_pegazo.png',
    excerpt:
      'En un parqueadero la plata se pierde en el detalle: un tiquete mal cobrado, una mensualidad vencida, un turno que no cuadra. Asi lo controlas todo desde un solo lugar.',
    intro:
      'Un parqueadero parece un negocio simple: entra un carro, sale un carro, se cobra. Pero ahi es justo donde se escapa la plata. Un tiempo mal calculado, un tiquete que se traspapela, una moto que entra y nadie registra, un turno que no cuadra en la noche. Cuando todo depende de la memoria del cuidador y de un talonario, el recaudo real nunca es el que deberia ser. Un software para parqueaderos convierte ese ir y venir en numeros claros: cuanto entro, por que concepto y quien lo cobro.',
    sections: [
      {
        h2: 'Por que el control manual te cuesta plata',
        body: [
          'El tiquete de papel y el cuaderno fallan por lo mismo: dependen de que alguien anote la hora de entrada exacta, calcule bien el tiempo y no se equivoque con el vuelto en plena hora pico. Un minuto de distraccion y ya cobraste de menos, o peor, dejaste salir un vehiculo sin cobrar.',
          'A eso se suma el relevo de turnos. Cuando cambia el cuidador y la base de la caja no esta cuadrada, nadie sabe si falta plata por un error o por algo mas. El resultado es desconfianza y un recaudo que siempre parece menor de lo que la ocupacion sugiere.',
        ],
      },
      {
        h2: 'Entradas y salidas: el corazon del cobro por tiempo',
        body: [
          'Lo primero que resuelve un buen sistema es registrar la entrada de cada vehiculo con su placa y su hora exacta. A la salida, el sistema calcula solo cuanto debe pagar segun el tiempo transcurrido y tu tarifa, sin que el cuidador tenga que sacar cuentas de cabeza.',
          'Esto cambia dos cosas: el cobro siempre es el correcto y la fila avanza rapido, porque el valor aparece en pantalla en el momento de salir. Ademas queda el registro de que vehiculo entro, a que hora y cuanto pago, para que nada salga sin quedar contabilizado.',
        ],
        list: [
          'Registro de entrada por placa y hora exacta.',
          'Calculo automatico del valor segun tiempo y tarifa.',
          'Tarifas distintas para carro, moto o bicicleta.',
          'Fraccion por minuto, hora o bloque, como tu lo manejes.',
          'Cobro en segundos en efectivo, transferencia o tarjeta.',
        ],
      },
      {
        h2: 'Mensualidades: el ingreso que no debes dejar vencer',
        body: [
          'La mensualidad es el ingreso mas estable de un parqueadero, pero tambien el que mas se descontrola. Sin un sistema, es facil perder de vista a quien ya se le vencio el plan y lleva dias entrando gratis sin que nadie se de cuenta.',
          'Con un software para parqueaderos manejas a cada cliente con plan mensual por separado del cobro por tiempo. Sabes quien esta al dia, a quien se le vence pronto y a quien ya se le paso, para que cobres a tiempo en vez de regalar cupos.',
        ],
      },
      {
        h2: 'Servicios adicionales y guarda de cascos',
        body: [
          'Muchos parqueaderos no solo cobran el espacio: tambien guardan cascos, prestan candados o cobran lavado. Si esos ingresos no quedan registrados, se vuelven plata suelta que se pierde entre el bolsillo y la caja.',
          'Lo ideal es que el mismo sistema te deje cobrar esos adicionales junto al parqueo, para que cada peso que entra quede dentro del recaudo del turno y no por fuera.',
        ],
      },
      {
        h2: 'Cierre de caja por turno, sin discusiones',
        body: [
          'Al final de cada turno, el sistema debe cuadrar solo lo recaudado contra lo que hay en la caja. Asi, cuando entrega el cuidador del dia y recibe el de la noche, el corte es claro: esto se cobro, esto deberia haber, esto hay.',
          'Ese cierre por turno es lo que elimina las discusiones y te deja ver el recaudo real de tu parqueadero dia a dia. Y como queda el registro de cada movimiento, al final del mes tienes los numeros ordenados para saber cuanto gano de verdad el negocio, no un estimado.',
        ],
      },
    ],
    faq: [
      {
        q: 'Como cobra el sistema el tiempo de parqueo?',
        a: 'Registras la entrada del vehiculo con su hora y, a la salida, el sistema calcula el valor segun el tiempo transcurrido y la tarifa que definiste. El cuidador no tiene que sacar cuentas y la fila avanza mas rapido.',
      },
      {
        q: 'Puedo manejar clientes con mensualidad y clientes por hora al mismo tiempo?',
        a: 'Si. Manejas las mensualidades aparte del cobro por tiempo: sabes quien esta al dia, a quien se le vence pronto y a quien ya se le paso, mientras sigues cobrando por hora a los ocasionales.',
      },
      {
        q: 'Como se que la caja del turno esta bien?',
        a: 'Al cerrar el turno, el sistema cuadra lo recaudado contra lo que hay en caja. El corte entre un cuidador y otro queda claro, sin discusiones, y ves el recaudo real de cada dia.',
      },
    ],
  },
  {
    slug: 'software-para-canchas-sinteticas-reservas',
    solutions: [
      'software-para-canchas-sinteticas',
      'crm-para-negocios',
      'software-punto-de-venta',
    ],
    title: 'Software para canchas sinteticas: llena tus reservas por hora',
    description:
      'Un software para canchas sinteticas organiza las reservas por hora y por cancha, cobra abonos y reduce las horas vacias. Guia para que tu negocio de canchas trabaje al maximo en Colombia.',
    keywords: [
      'software para canchas sinteticas',
      'reservas de canchas por hora',
      'alquiler de cancha de futbol',
      'calendario de ocupacion canchas',
      'sistema para canchas sinteticas',
    ],
    date: '2026-12-17',
    updated: '2026-12-17',
    readingMinutes: 6,
    cover: '/images/logo_pegazo.png',
    excerpt:
      'En unas canchas sinteticas el producto es el tiempo: cada hora que no se reserva no vuelve. Asi ordenas la agenda para que ninguna franja se quede vacia por desorden.',
    intro:
      'Unas canchas sinteticas no venden un producto que puedas guardar: venden tiempo. Una hora de las ocho de la noche de un viernes que se queda vacia es plata que no se recupera nunca. Y casi siempre no se pierde por falta de clientes, sino por desorden: dos grupos que creian tener la misma hora, un abono que nadie anoto, una reserva que quedo en un chat de WhatsApp perdido. Un software para canchas sinteticas pone cada cancha y cada hora en un solo calendario, para que vendas todas las franjas sin cruces ni confusiones.',
    sections: [
      {
        h2: 'Cada cancha es un recurso con sus propias horas',
        body: [
          'El error de manejar las reservas en un cuaderno o en la memoria es que no distingue entre canchas. Si tienes dos o tres escenarios, cada uno tiene su propia agenda del dia, y mezclarlas lleva a cruces: le prometes a dos grupos la misma cancha a la misma hora.',
          'Un buen sistema trata cada cancha como un recurso independiente, con su calendario por franja horaria. Asi ves de un vistazo que cancha esta libre a las siete, cual a las nueve, y llenas los huecos ofreciendo las horas que todavia estan disponibles.',
        ],
      },
      {
        h2: 'El calendario de ocupacion: tu mapa de la plata',
        body: [
          'Ver la ocupacion en un calendario cambia la forma de vender. Dejas de responder de memoria y empiezas a ofrecer: cuando alguien pide las ocho y ya esta tomada, le ofreces las siete o las nueve en el acto, en vez de perder la reserva.',
          'Ese mismo calendario te dice que horas y que dias rinden mas y cuales estan muertos. Con ese dato puedes mover precios o promociones hacia las franjas flojas para llenarlas, en vez de adivinar.',
        ],
        list: [
          'Reserva por hora y por cancha, sin cruces.',
          'Vista del dia y de la semana por cada escenario.',
          'Horas libres visibles para ofrecerlas al instante.',
          'Bloqueo de franjas por mantenimiento o lluvia.',
          'Reportes de ocupacion por cancha, dia y hora.',
        ],
      },
      {
        h2: 'Abonos: separa la reserva y asegura la hora',
        body: [
          'En este negocio el que reserva y no llega te deja la hora vacia y sin poder revenderla. Por eso el abono es clave: cobrar una parte para separar compromete al cliente y te protege de los que reservan y desaparecen.',
          'El sistema debe dejarte recibir el pago total o un abono para apartar la franja, y llevar la cuenta de cuanto queda por pagar. Asi, cuando el grupo llega a jugar, ya sabes cuanto abono y cuanto debe completar.',
        ],
      },
      {
        h2: 'Membresias y clientes que vuelven',
        body: [
          'Los equipos que juegan todas las semanas son tu ingreso mas seguro. Tenerlos identificados, con su hora habitual y su historial, te permite ofrecerles un plan o una membresia para que reserven fijo y no se vayan a otra cancha.',
          'Guardar quien es cada cliente y cada cuanto juega tambien te deja mandarle un recordatorio de su reserva o avisarle de un torneo. Esa relacion es la que llena las canchas entre semana, no solo los fines.',
        ],
      },
      {
        h2: 'Adicionales: lo que suma a cada reserva',
        body: [
          'La cancha no es el unico ingreso. Las bebidas, el alquiler de petos o balones y otros adicionales suman en cada partido. Si los cobras aparte y sin registro, esa plata se diluye.',
          'Cobrar esos adicionales junto con la reserva, en la misma cuenta, hace que cada hora de juego deje mas y que el cierre del dia refleje todo lo que de verdad entro a tu negocio.',
        ],
      },
    ],
    faq: [
      {
        q: 'Puedo manejar varias canchas sin que se me crucen las reservas?',
        a: 'Si. Cada cancha funciona como un recurso independiente con su propio calendario por hora. Ves que escenario esta libre en cada franja y evitas prometerle la misma hora a dos grupos.',
      },
      {
        q: 'Como evito perder plata con los que reservan y no llegan?',
        a: 'Recibiendo un abono para separar la reserva. El sistema registra cuanto pago y cuanto queda, asi el cliente se compromete y tu aseguras la hora en vez de dejarla vacia.',
      },
      {
        q: 'Sirve para manejar equipos fijos con membresia?',
        a: 'Si. Guardas a cada cliente con su hora habitual y su historial, y puedes ofrecerle un plan o membresia para que reserve fijo, ademas de enviarle recordatorios de su partido.',
      },
    ],
  },
  {
    slug: 'software-para-prestamistas-y-creditos',
    solutions: [
      'software-para-prestamistas-y-financieras',
      'crm-para-negocios',
      'software-contable',
    ],
    title: 'Software para prestamistas: controla creditos, cobro y cartera',
    description:
      'Un software para prestamistas lleva cada prestamo con su plan de cuotas, calcula la mora sola y le da al cobrador su ruta del dia. Aprende a controlar tu cartera de creditos en Colombia sin cuadernos.',
    keywords: [
      'software para prestamistas',
      'software de creditos y cobranza',
      'control de cartera de prestamos',
      'app para cobro diario',
      'calculo de intereses y mora',
    ],
    date: '2026-12-17',
    updated: '2026-12-17',
    readingMinutes: 7,
    cover: '/images/logo_pegazo.png',
    excerpt:
      'Prestar es facil; cobrar bien y saber cuanto tienes en la calle es lo dificil. Asi controlas cada prestamo, la mora y la ruta del cobrador sin perder plata en cuentas a mano.',
    intro:
      'En un negocio de prestamos la plata no esta en la caja: esta en la calle, en manos de decenas de clientes con cuotas que vencen en fechas distintas. Si todo eso vive en un cuaderno, tarde o temprano se descontrola: no sabes con certeza cuanto tienes prestado, cuanto esta en mora ni cuanto recaudaste hoy de verdad. Un software para prestamistas lleva cada credito con su plan de cuotas, calcula los intereses y la mora solo, y le da a cada cobrador su ruta del dia, para que la cartera deje de ser un misterio.',
    sections: [
      {
        h2: 'Cada prestamo con su plan de cuotas',
        body: [
          'Lo primero es dejar de calcular a mano. Cuando registras un prestamo con su capital, su tasa, su plazo y su frecuencia, el sistema arma solo el plan de cuotas: cuanto paga el cliente, cuando y cuanto es interes y cuanto capital.',
          'Esto aplica igual para el que paga diario, semanal, quincenal o mensual. Defines la frecuencia y, si manejas paga diario, hasta los dias sin cobro como los domingos y el redondeo de la cuota. El cliente sabe exactamente a que atenerse y tu dejas de improvisar cada cobro.',
        ],
        list: [
          'Capital, tasa, plazo y frecuencia por cada prestamo.',
          'Cuota diaria, semanal, quincenal o mensual.',
          'Plan de pagos generado automaticamente.',
          'Dias sin cobro y redondeo de la cuota configurables.',
          'Interes y capital separados en cada cuota.',
        ],
      },
      {
        h2: 'Tasa por cliente, sin volverte loco',
        body: [
          'No todos tus clientes pagan la misma tasa. A unos les prestas mas barato por antiguos o por buen comportamiento, y a otros no. Manejar eso de memoria es un error seguro.',
          'Un buen sistema resuelve la tasa en cascada: usa la propia del cliente si la tiene, si no la de su producto de credito, y si no la tasa por defecto de la empresa. Asi cada prestamo sale con el interes correcto sin que tengas que recordar el caso de cada quien.',
        ],
      },
      {
        h2: 'Mora automatica: que el atraso se cobre solo',
        body: [
          'La mora es donde mas plata se pierde, porque calcularla a mano es tedioso y muchos terminan por no cobrarla. Dejar que el sistema la calcule sobre el capital vencido, con los dias de gracia que tu definas, cambia eso.',
          'Y cuando el cliente abona, el pago se aplica en el orden correcto: primero a la mora, luego al interes y despues al capital. Asi el saldo refleja la realidad y nadie queda debiendo menos de lo que debe por un error de cuentas.',
        ],
      },
      {
        h2: 'La ruta del cobrador en el bolsillo',
        body: [
          'Si tienes cobradores, cada uno necesita saber a quien cobrarle hoy sin cargar un cuaderno con toda la cartera. Lo ideal es que cada cobrador vea solo su cartera: lo que vence hoy, lo que ya esta vencido, y pueda registrar el abono en el momento, con un toque.',
          'Eso ordena el dia del cobrador y te da a ti el control: ves cuanto salio a cobrar cada uno y cuanto entro de verdad, sin esperar a que llegue en la noche a rendir cuentas en papel.',
        ],
      },
      {
        h2: 'Abonos, liquidacion y refinanciacion',
        body: [
          'Un prestamo no siempre termina como empezo. A veces el cliente quiere abonar a capital para pagar menos interes, a veces liquida todo de una, a veces hay que refinanciar porque se atraso. Hacer esos recalculos a mano es donde se cometen los errores que te cuestan plata.',
          'El sistema debe recalcular los intereses y cerrar o reestructurar la deuda solo, y entregar un recibo al cliente, idealmente por WhatsApp. Al final, ves tu cartera por edades: cuanto tienes en la calle, cuanto esta al dia y cuanto vencido, que es la foto real de tu negocio.',
        ],
      },
    ],
    faq: [
      {
        q: 'Puedo manejar cobro diario o paga diario?',
        a: 'Si. Defines la frecuencia diaria, los dias sin cobro como los domingos y el redondeo de la cuota. El cobrador ve su ruta cada manana con lo que debe recaudar ese dia.',
      },
      {
        q: 'Cada cliente puede tener una tasa de interes distinta?',
        a: 'Si. La tasa se resuelve en cascada: primero la propia del cliente, si no la de su producto de credito, y si no la tasa por defecto de la empresa. Cada prestamo sale con el interes correcto sin que lo recuerdes de memoria.',
      },
      {
        q: 'Como se calcula la mora y como se aplican los abonos?',
        a: 'La mora se calcula sobre el capital vencido con los dias de gracia que definas. Cuando el cliente abona, el pago se aplica primero a la mora, luego al interes y despues al capital, para que el saldo siempre refleje la realidad.',
      },
    ],
  },
  {
    slug: 'como-crear-una-tienda-online-para-tu-negocio',
    solutions: [
      'software-para-tienda-online',
      'software-de-inventario',
      'software-punto-de-venta',
    ],
    title: 'Como crear una tienda online para tu negocio en Colombia',
    description:
      'Guia practica para crear una tienda online conectada a tu inventario: catalogo web, pagos con Wompi (tarjeta, PSE y Nequi), envios y recoger en tienda. Vende por internet sin llevar dos inventarios.',
    keywords: [
      'crear tienda online',
      'como hacer una tienda online',
      'tienda online con inventario',
      'pagos Wompi tienda online',
      'vender por internet Colombia',
    ],
    date: '2026-12-17',
    updated: '2026-12-17',
    readingMinutes: 7,
    cover: '/images/logo_pegazo.png',
    excerpt:
      'Crear una tienda online no tiene que significar llevar dos inventarios ni pelear con pasarelas de pago. Estos son los pasos reales para vender por internet sin complicarte.',
    intro:
      'Cada vez mas clientes buscan, comparan y compran desde el celular antes de pisar un local. Tener una tienda online dejo de ser un lujo para ser otra puerta por donde entran ventas, incluso de noche y los domingos. El problema es que muchos dueños creen que montar una tienda online es caro, complicado y que los obliga a llevar un inventario aparte del fisico. No tiene que ser asi. En esta guia te mostramos, paso a paso, como crear una tienda online para tu negocio sin cargar los productos dos veces ni enredarte con los pagos.',
    sections: [
      {
        h2: 'Antes de empezar: que necesitas tener listo',
        body: [
          'Una tienda online no se construye de la nada: se alimenta de lo que ya tienes en tu negocio. Si ya manejas tus productos en un sistema, la mitad del camino esta hecho, porque el catalogo web sale de ese mismo inventario.',
          'Lo que conviene tener ordenado antes de publicar es basico pero marca la diferencia en cuanto vendes: buenas fotos, precios claros y descripciones que respondan lo que el cliente se pregunta.',
        ],
        list: [
          'Tus productos cargados con nombre, precio y stock.',
          'Fotos nitidas de cada producto, idealmente en fondo limpio.',
          'Descripciones cortas que resuelvan dudas del comprador.',
          'Definido como vas a entregar: envio, recoger en tienda o ambos.',
          'Una cuenta para recibir los pagos en linea.',
        ],
      },
      {
        h2: 'Paso 1: arma tu catalogo desde tu inventario',
        body: [
          'El error mas comun y mas caro es montar la tienda online en una plataforma aparte y terminar manejando dos inventarios: uno en el local y otro en la web. Cuando vendes el ultimo en el mostrador pero la web sigue mostrandolo disponible, vendes algo que no tienes y quedas mal con el cliente.',
          'La forma correcta es que la tienda online use el mismo inventario de tu punto fisico. Cargas cada producto una sola vez y aparece en los dos canales. Lo que vendes en el local se descuenta de la web y viceversa, en tiempo real, sin que tengas que estar sincronizando nada a mano.',
        ],
      },
      {
        h2: 'Paso 2: configura los pagos con Wompi',
        body: [
          'De nada sirve una tienda bonita si el cliente no puede pagar facil. En Colombia la gente paga de formas muy distintas, y tu tienda debe aceptarlas todas para no perder la venta en el ultimo paso.',
          'Con una pasarela como Wompi tu tienda online recibe los medios de pago que de verdad usa la gente, directo a tu cuenta, sin que el cliente tenga que salir de la tienda. Esto le da confianza para comprar y a ti te confirma el pago al instante.',
        ],
        list: [
          'Tarjeta de credito y debito.',
          'PSE para pago directo desde la cuenta bancaria.',
          'Nequi y otros medios digitales.',
          'Confirmacion del pago al instante, sin verificar a mano.',
        ],
      },
      {
        h2: 'Paso 3: define envios y recoger en tienda',
        body: [
          'La entrega es parte de la venta. Algunos clientes quieren que les llegue a la casa; otros prefieren pagar en linea y pasar a recoger para no esperar ni pagar envio. Ofrecer las dos opciones vende mas, porque te adaptas a lo que cada quien prefiere.',
          'Al crear tu tienda online decide que zonas cubres con envio, cuanto cobras y si habilitas la opcion de recoger en el local. Dejar esto claro desde el inicio evita reclamos y pedidos que no puedes cumplir.',
        ],
      },
      {
        h2: 'Paso 4: haz que Google te encuentre',
        body: [
          'Una tienda que nadie encuentra no vende. Por eso el storefront de tu tienda online debe estar pensado para que Google lo muestre cuando alguien busca lo que tu vendes en tu ciudad.',
          'Usa en tus productos las palabras que la gente realmente escribe al buscar, describe bien cada articulo y manten los precios y el stock al dia. Mientras mejor presentada y mas completa este tu tienda, mas facil es que aparezca en los resultados y llegue trafico que no tuviste que pagar.',
        ],
      },
      {
        h2: 'Paso 5: maneja tus pedidos y mide resultados',
        body: [
          'Publicar la tienda es el comienzo, no el final. Cuando empiezan a entrar pedidos, necesitas verlos ordenados, saber cual despachar, cual esta pagado y cual quedo pendiente, sin perseguir la informacion en varios lados.',
          'Lo ideal es que los pedidos de la web lleguen al mismo lugar donde ya manejas las ventas del local, para que todo tu negocio este cuadrado en un solo panel. Asi ves cuanto vendiste por internet y cuanto en tienda, y decides que productos empujar en cada canal.',
        ],
      },
    ],
    faq: [
      {
        q: 'Tengo que cargar los productos dos veces, uno para la tienda y otro para la web?',
        a: 'No. Lo recomendable es que tu tienda online use el mismo inventario del punto fisico. Cargas cada producto una sola vez y el stock se descuenta parejo en los dos canales, en tiempo real.',
      },
      {
        q: 'Que medios de pago puedo aceptar en la tienda online?',
        a: 'Con una pasarela como Wompi tu tienda recibe tarjeta de credito y debito, PSE y medios digitales como Nequi, directo a tu cuenta y con confirmacion del pago al instante, sin que el cliente salga de la tienda.',
      },
      {
        q: 'Puedo ofrecer envio y tambien recoger en tienda?',
        a: 'Si. Defines las zonas y el costo de envio y habilitas la opcion de recoger en el local. Ofrecer ambas te adapta a lo que cada cliente prefiere y te ayuda a cerrar mas ventas.',
      },
    ],
  },
];

export function getAllPosts() {
  // Más recientes primero.
  return [...POSTS].sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getPostBySlug(slug) {
  return POSTS.find((p) => p.slug === slug) || null;
}
