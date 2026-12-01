/**
 * Sample websites for fictitious businesses, shown to prospects who have no website
 * ("¿Les mando un ejemplo?"). They live at /es/demo/<slug>, are not indexed, and every
 * call to action goes to imSoft's WhatsApp with a message that says which sample the
 * person saw, so the conversation starts with that context.
 *
 * All of them render with the same template (src/components/demo/demo-site.tsx); a new
 * industry is one more entry here. Photos come from Unsplash, whose license allows
 * commercial use.
 */
import type { DemoFont } from '@/components/demo/fonts'

export const IMSOFT_WHATSAPP = '523325365558'

export type DemoIcon = 'sparkles' | 'smile' | 'gem' | 'heart' | 'shield' | 'stethoscope' | 'utensils' | 'truck' | 'calendar' | 'hammer' | 'ruler' | 'home' | 'scale' | 'briefcase' | 'file' | 'users' | 'wrench' | 'paint' | 'zap' | 'key'

export interface DemoSite {
  /** Industry with its article, as it reads in "la página de ejemplo del taller mecánico". */
  label: string
  title: string
  font: DemoFont
  /** `round`: soft corners and pills. `square`: hard edges. */
  shape: 'round' | 'square'
  /** `split`: text beside a framed photo. `full`: photo behind the text. */
  hero: 'split' | 'full'
  colors: {
    bg: string
    fg: string
    accent: string
    accentFg: string
    /** Background of the dark band (services). */
    band: string
    bandFg: string
    /** Background of the soft band (reviews). */
    soft: string
    /** Highlight over the hero photo when `accent` is too dark to read there. */
    heroAccent?: string
  }
  /** Name of the services section in the menu and buttons ("Servicios", "Menú"…). */
  servicesNav?: string
  name: string
  tagline: string
  eyebrow: string
  /** Headline; the part between *asterisks* gets the accent color. */
  headline: string
  lead: string
  cta: string
  ctaShort: string
  rating: string
  reviewCount: number
  heroImage: string
  heroAlt: string
  servicesTitle: string
  servicesLead: string
  services: { name: string; text: string; icon?: DemoIcon; price?: string }[]
  about: { eyebrow: string; title: string; text: string; images: [string, string]; alts: [string, string]; stats: [string, string][] }
  steps?: { title: string; text: string }[]
  gallery?: { id: string; alt: string }[]
  reviewsTitle: string
  reviews: { name: string; text: string }[]
  address: string
  mapQuery: string
  hours: [string, string][]
}

export const DEMO_SITES = {
  'consultorio-dental': {
    label: 'del consultorio dental',
    title: 'Dental Alba · Odontología integral en Guadalajara',
    font: 'serif',
    shape: 'round',
    hero: 'split',
    colors: { bg: '#fbf8f3', fg: '#1d2b2a', accent: '#2f7d73', accentFg: '#ffffff', band: '#1d2b2a', bandFg: '#fbf8f3', soft: '#efe6d8' },
    name: 'Dental Alba',
    tagline: 'Odontología integral',
    eyebrow: 'Chapultepec · Guadalajara',
    headline: 'Una sonrisa sana, *sin prisas* ni sustos.',
    lead: 'Consultorio familiar con más de 12 años cuidando dientes en Guadalajara. Te explicamos todo antes de empezar y el presupuesto va por escrito.',
    cta: 'Agenda tu valoración sin costo',
    ctaShort: 'Agendar cita',
    rating: '4.9',
    reviewCount: 186,
    heroImage: '1629909613654-28e377c37b09',
    heroAlt: 'Consultorio dental luminoso',
    servicesTitle: 'Todo lo que tu boca necesita, *en un solo lugar*.',
    servicesLead: 'Primera valoración sin costo y plan de pagos en tratamientos largos.',
    services: [
      { icon: 'sparkles', name: 'Limpieza dental', text: 'Profilaxis con ultrasonido y pulido. Sales en 40 minutos con la boca como nueva.' },
      { icon: 'smile', name: 'Ortodoncia invisible', text: 'Alineadores transparentes con revisión mensual y plan de pagos.' },
      { icon: 'gem', name: 'Blanqueamiento', text: 'Tratamiento en consultorio con luz LED, sin sensibilidad.' },
      { icon: 'heart', name: 'Endodoncia', text: 'Tratamiento de conductos con anestesia controlada y sin dolor.' },
      { icon: 'shield', name: 'Resinas y coronas', text: 'Restauraciones del color de tu diente, hechas para durar.' },
      { icon: 'stethoscope', name: 'Implantes', text: 'Valoración con radiografía digital y presupuesto por escrito.' },
    ],
    about: {
      eyebrow: 'Nosotros',
      title: 'La Dra. Alba Ríos y su equipo te atienden de principio a fin.',
      text: 'Cirujana dentista por la Universidad de Guadalajara, con especialidad en ortodoncia. Usamos radiografía digital, material esterilizado en cada cita y te mandamos recordatorio por WhatsApp un día antes.',
      images: ['1588776814546-1ffcf47267a5', '1609840114035-3c981b782dfe'],
      alts: ['Dentista revisando una radiografía', 'Paciente con alineadores transparentes'],
      stats: [['12', 'años de experiencia'], ['+3,000', 'pacientes atendidos'], ['4.9', 'en Google']],
    },
    reviewsTitle: 'Lo que dicen nuestros pacientes',
    reviews: [
      { name: 'Mariana G.', text: 'Me daban pánico los dentistas y aquí por fin me sentí tranquila. Todo me lo explicaron antes de empezar.' },
      { name: 'Jorge R.', text: 'Agendé por WhatsApp un sábado y me atendieron a la hora. El consultorio está impecable.' },
      { name: 'Lucía P.', text: 'Llevo a mis dos hijos desde hace años. La doctora tiene una paciencia increíble con ellos.' },
    ],
    address: 'Av. Chapultepec, col. Americana, Guadalajara, Jal.',
    mapQuery: 'Av. Chapultepec, Americana, Guadalajara',
    hours: [['Lunes a viernes', '9:00 – 19:00'], ['Sábado', '9:00 – 14:00'], ['Domingo', 'Cerrado']],
  },

  'taller-mecanico': {
    label: 'del taller mecánico',
    title: 'Taller Ledesma · Mecánica automotriz en Zapopan',
    font: 'condensed',
    shape: 'square',
    hero: 'full',
    colors: { bg: '#111111', fg: '#f2f0ea', accent: '#ffc531', accentFg: '#111111', band: '#ffc531', bandFg: '#111111', soft: '#1a1a1a' },
    name: 'Taller Ledesma',
    tagline: 'Mecánica automotriz',
    eyebrow: 'Desde 1998 en Zapopan',
    headline: 'Tu coche en manos *de confianza*',
    lead: 'Mecánica general, frenos, suspensión y diagnóstico por computadora. Te damos el precio antes de empezar y te mandamos fotos del avance.',
    cta: 'Cotiza por WhatsApp',
    ctaShort: 'Cotizar',
    rating: '4.8',
    reviewCount: 240,
    heroImage: '1625047509168-a7026f36de04',
    heroAlt: 'Mecánico revisando el motor de una camioneta',
    servicesTitle: 'Servicios',
    servicesLead: 'Revisión sin costo mientras esperas.',
    services: [
      { name: 'Afinación mayor y menor', text: 'Bujías, filtros, limpieza de inyectores y escaneo. Te decimos el precio antes de tocar el coche.' },
      { name: 'Frenos', text: 'Balatas, discos y líquido. Revisión gratis mientras esperas.' },
      { name: 'Suspensión y dirección', text: 'Amortiguadores, rótulas, terminales y alineación.' },
      { name: 'Cambio de aceite', text: 'Aceite sintético o convencional con filtro, en 30 minutos.' },
      { name: 'Diagnóstico por computadora', text: 'Leemos los códigos del tablero y te explicamos qué tiene, sin rodeos.' },
      { name: 'Clutch y transmisión', text: 'Kit de clutch, volante y revisión de caja estándar o automática.' },
    ],
    about: {
      eyebrow: 'El taller',
      title: 'Tres generaciones arreglando coches en la misma esquina.',
      text: 'Don Ramón abrió el taller en 1998 y hoy lo atienden sus hijos. Trabajamos con refacciones de marca, te enseñamos la pieza que cambiamos y te damos garantía por escrito.',
      images: ['1619642751034-765dfdf7c58e', '1530046339160-ce3e530c7d2f'],
      alts: ['Mecánico ajustando una pieza del motor', 'Pared de herramientas del taller'],
      stats: [['+25', 'años en Zapopan'], ['6 meses', 'de garantía'], ['4.8', 'en Google']],
    },
    steps: [
      { title: 'Escríbenos', text: 'Mándanos por WhatsApp el modelo y qué le pasa a tu coche.' },
      { title: 'Te cotizamos', text: 'Te damos un precio claro antes de empezar. Sin sorpresas.' },
      { title: 'Lo dejamos listo', text: 'Te mandamos fotos del avance y te avisamos cuando esté.' },
    ],
    gallery: [
      { id: '1487754180451-c456f719a1fc', alt: 'Cambio de aceite' },
      { id: '1530046339160-ce3e530c7d2f', alt: 'Herramientas del taller' },
      { id: '1619642751034-765dfdf7c58e', alt: 'Reparación de motor' },
    ],
    reviewsTitle: 'Clientes que regresan',
    reviews: [
      { name: 'Carlos M.', text: 'Honestos de verdad: me dijeron que solo eran las balatas cuando en otro lado me querían cambiar todo.' },
      { name: 'Ana V.', text: 'Me mandaron fotos de la pieza dañada por WhatsApp. Así da gusto dejar el coche.' },
      { name: 'Ricardo S.', text: 'Afinación lista el mismo día y a buen precio. Ya llevo tres años con ellos.' },
    ],
    address: 'Av. Guadalupe, col. Chapalita, Zapopan, Jal.',
    mapQuery: 'Av. Guadalupe, Chapalita, Zapopan',
    hours: [['Lunes a viernes', '8:30 – 18:30'], ['Sábado', '8:30 – 14:00'], ['Domingo', 'Cerrado']],
  },

  restaurante: {
    label: 'del restaurante',
    title: 'La Mesa de Tita · Cocina tapatía en Guadalajara',
    font: 'warm',
    shape: 'round',
    hero: 'full',
    colors: { bg: '#fff8ee', fg: '#2b1a12', accent: '#c2410c', accentFg: '#ffffff', band: '#2b1a12', bandFg: '#fff8ee', soft: '#f6e7d2', heroAccent: '#fdba74' },
    servicesNav: 'Menú',
    name: 'La Mesa de Tita',
    tagline: 'Cocina tapatía',
    eyebrow: 'Santa Tere · Guadalajara',
    headline: 'Sabor de casa, *hecho al momento*.',
    lead: 'Tacos, tortas ahogadas y guisos del día con recetas de la abuela Tita. Come aquí, pide para llevar o recibe a domicilio.',
    cta: 'Haz tu pedido por WhatsApp',
    ctaShort: 'Pedir',
    rating: '4.7',
    reviewCount: 412,
    heroImage: '1599974579688-8dbdd335c77f',
    heroAlt: 'Tacos de barbacoa con cilantro y cebolla',
    servicesTitle: 'Lo más pedido',
    servicesLead: 'Menú completo y precios en el WhatsApp. Envío gratis en pedidos de más de $350.',
    services: [
      { name: 'Torta ahogada', text: 'Birote salado, carnitas y salsa de jitomate con chile de árbol al gusto.', price: '$85' },
      { name: 'Orden de tacos de barbacoa', text: 'Cinco tacos con consomé, cebolla, cilantro y limón.', price: '$110' },
      { name: 'Carne en su jugo', text: 'Con frijoles de la olla, tocino, cebollitas asadas y tortillas hechas a mano.', price: '$145' },
      { name: 'Pozole rojo', text: 'Jueves y fines de semana. Plato grande con tostadas y crema.', price: '$120' },
      { name: 'Enchiladas tapatías', text: 'Bañadas en salsa de chile guajillo, con lechuga y papa con zanahoria.', price: '$115' },
      { name: 'Agua fresca del día', text: 'Jamaica, horchata o la de temporada, en litro.', price: '$40' },
    ],
    about: {
      eyebrow: 'Nuestra historia',
      title: 'Empezamos con cuatro mesas y la cazuela de la abuela.',
      text: 'Desde 2009 cocinamos todos los días con ingredientes del mercado. Hacemos eventos, pedidos para oficina y comida para llevar los siete días de la semana.',
      images: ['1565299585323-38d6b0865b47', '1552566626-52f8b828add9'],
      alts: ['Tacos recién servidos con limón', 'Interior del restaurante'],
      stats: [['2009', 'abrimos'], ['7 días', 'a la semana'], ['4.7', 'en Google']],
    },
    gallery: [
      { id: '1551504734-5ee1c4a1479b', alt: 'Plato de tacos' },
      { id: '1555396273-367ea4eb4db5', alt: 'Comedor del restaurante' },
      { id: '1565299585323-38d6b0865b47', alt: 'Tacos con limón' },
    ],
    reviewsTitle: 'Lo que dicen nuestros comensales',
    reviews: [
      { name: 'Paola H.', text: 'La torta ahogada está como debe ser. Pedimos a domicilio y llegó calientita.' },
      { name: 'Miguel A.', text: 'La carne en su jugo es de las mejores que he probado en Guadalajara. Porciones generosas.' },
      { name: 'Fernanda L.', text: 'Hicimos el cumpleaños de mi papá aquí y nos atendieron increíble. Ya reservamos para Navidad.' },
    ],
    address: 'C. José Clemente Orozco, col. Santa Teresita, Guadalajara, Jal.',
    mapQuery: 'José Clemente Orozco, Santa Teresita, Guadalajara',
    hours: [['Lunes a sábado', '8:00 – 18:00'], ['Domingo', '8:00 – 16:00']],
  },

  ferreteria: {
    label: 'de la ferretería',
    title: 'Ferretería Monteverde · Material y herramienta en Zapopan',
    font: 'condensed',
    shape: 'square',
    hero: 'split',
    colors: { bg: '#f4f1ea', fg: '#1b1b1b', accent: '#d62d20', accentFg: '#ffffff', band: '#1b1b1b', bandFg: '#f4f1ea', soft: '#e8e2d5' },
    name: 'Ferretería Monteverde',
    tagline: 'Material y herramienta',
    eyebrow: 'Zapopan · Desde 1992',
    headline: 'Lo que tu obra necesita, *hoy mismo*.',
    lead: 'Herramienta, material eléctrico, plomería, pintura y tornillería. Cotiza por WhatsApp y te lo apartamos o te lo llevamos a tu obra.',
    cta: 'Cotiza por WhatsApp',
    ctaShort: 'Cotizar',
    rating: '4.6',
    reviewCount: 158,
    heroImage: '1586864387967-d02ef85d93e8',
    heroAlt: 'Martillo sobre una mesa de madera',
    servicesTitle: 'Todo en un solo lugar',
    servicesLead: 'Precios de mayoreo para contratistas y entrega en obra en la zona metropolitana.',
    services: [
      { icon: 'hammer', name: 'Herramienta', text: 'Manual y eléctrica de las marcas que conoces, con garantía.' },
      { icon: 'zap', name: 'Material eléctrico', text: 'Cable, contactos, centros de carga y lámparas.' },
      { icon: 'wrench', name: 'Plomería', text: 'Tubería, conexiones, llaves, tinacos y bombas.' },
      { icon: 'paint', name: 'Pintura', text: 'Vinílica, esmalte e impermeabilizante. Igualamos tu color.' },
      { icon: 'key', name: 'Duplicado de llaves', text: 'Llaves sencillas y de seguridad al momento.' },
      { icon: 'truck', name: 'Entrega en obra', text: 'Te llevamos el material el mismo día en pedidos antes de la 1 p. m.' },
    ],
    about: {
      eyebrow: 'La ferretería',
      title: 'Atendidos por gente que sabe de obra.',
      text: 'Llevamos más de 30 años surtiendo a familias, maestros de obra y contratistas de Zapopan. Si no sabes qué pieza necesitas, mándanos una foto y te decimos.',
      images: ['1581783898377-1c85bf937427', '1530124566582-a618bc2615dc'],
      alts: ['Herramientas sobre fondo blanco', 'Pinzas y herramienta de mano'],
      stats: [['+30', 'años en Zapopan'], ['+8,000', 'productos'], ['4.6', 'en Google']],
    },
    steps: [
      { title: 'Manda tu lista', text: 'Escríbenos por WhatsApp lo que necesitas o una foto de la pieza.' },
      { title: 'Te cotizamos', text: 'Te respondemos con precio y existencia en minutos.' },
      { title: 'Recoge o recibe', text: 'Pasa por él ya apartado o te lo llevamos a tu obra.' },
    ],
    reviewsTitle: 'Clientes de toda la vida',
    reviews: [
      { name: 'Ing. Roberto C.', text: 'Les mando la lista por WhatsApp en la mañana y a mediodía ya tengo el material en la obra.' },
      { name: 'Laura S.', text: 'Les enseñé una foto de la llave que se me rompió y me dieron la pieza exacta. Muy amables.' },
      { name: 'Don Javier', text: 'Precios justos y siempre tienen lo que busco. Voy desde hace más de diez años.' },
    ],
    address: 'Av. Ávila Camacho, col. Jardines del Country, Zapopan, Jal.',
    mapQuery: 'Av. Ávila Camacho, Jardines del Country, Guadalajara',
    hours: [['Lunes a viernes', '8:00 – 19:00'], ['Sábado', '8:00 – 15:00'], ['Domingo', 'Cerrado']],
  },

  constructora: {
    label: 'de la constructora',
    title: 'Basalto Construcciones · Construcción y remodelación en Guadalajara',
    font: 'grotesk',
    shape: 'square',
    hero: 'full',
    colors: { bg: '#f2f2f0', fg: '#141414', accent: '#f26b1d', accentFg: '#ffffff', band: '#141414', bandFg: '#f2f2f0', soft: '#e4e3df' },
    name: 'Basalto',
    tagline: 'Construcciones',
    eyebrow: 'Construcción y remodelación',
    headline: 'Construimos tu proyecto *a tiempo y sin sorpresas*.',
    lead: 'Casas, locales y remodelaciones en la zona metropolitana de Guadalajara. Presupuesto detallado, avance semanal con fotos y un solo responsable de principio a fin.',
    cta: 'Pide tu presupuesto',
    ctaShort: 'Presupuesto',
    rating: '4.9',
    reviewCount: 64,
    heroImage: '1600585154340-be6161a56a0c',
    heroAlt: 'Casa moderna terminada con jardín',
    servicesTitle: 'Qué hacemos',
    servicesLead: 'Visita a tu terreno o inmueble sin costo dentro de la zona metropolitana.',
    services: [
      { icon: 'home', name: 'Casa habitación', text: 'Desde el proyecto y los permisos hasta la entrega de llaves.' },
      { icon: 'ruler', name: 'Proyecto arquitectónico', text: 'Planos, renders y presupuesto por etapas antes de empezar.' },
      { icon: 'paint', name: 'Remodelaciones', text: 'Cocinas, baños, fachadas y ampliaciones con tiempos claros.' },
      { icon: 'briefcase', name: 'Locales y oficinas', text: 'Adecuaciones comerciales trabajando en horarios que no frenen tu negocio.' },
      { icon: 'hammer', name: 'Obra civil', text: 'Bardas, losas, cimentación e impermeabilización.' },
      { icon: 'file', name: 'Permisos y trámites', text: 'Licencias de construcción y alineamiento ante el municipio.' },
    ],
    about: {
      eyebrow: 'Por qué Basalto',
      title: 'Sabes en qué va tu obra cada semana.',
      text: 'Cada proyecto tiene un residente responsable, un calendario por etapas y un reporte semanal con fotos y gastos. Pagas conforme avanza la obra, nunca por adelantado.',
      images: ['1503387762-592deb58ef4e', '1504307651254-35680f356dfd'],
      alts: ['Arquitecto revisando planos', 'Trabajadores en una obra'],
      stats: [['+120', 'obras entregadas'], ['15', 'años construyendo'], ['4.9', 'en Google']],
    },
    steps: [
      { title: 'Visita sin costo', text: 'Vamos a tu terreno o inmueble y escuchamos lo que quieres.' },
      { title: 'Presupuesto por etapas', text: 'Te entregamos planos, calendario y costo de cada etapa.' },
      { title: 'Obra con reporte semanal', text: 'Fotos, avance y gastos cada semana hasta la entrega.' },
    ],
    gallery: [
      { id: '1600596542815-ffad4c1539a9', alt: 'Casa con alberca terminada' },
      { id: '1541888946425-d81bb19240f5', alt: 'Equipo en obra' },
      { id: '1600585154340-be6161a56a0c', alt: 'Fachada de casa moderna' },
    ],
    reviewsTitle: 'Clientes que ya viven en su proyecto',
    reviews: [
      { name: 'Familia Orozco', text: 'Nos entregaron la casa en la fecha prometida. Los reportes de cada semana nos dieron mucha tranquilidad.' },
      { name: 'Andrea M.', text: 'Remodelaron la cocina y el baño en cinco semanas. Todo limpio y como lo planeamos.' },
      { name: 'Luis F.', text: 'Adecuaron mi local trabajando de noche para no cerrar. Muy profesionales.' },
    ],
    address: 'Av. Patria, col. Jardines Universidad, Zapopan, Jal.',
    mapQuery: 'Av. Patria, Jardines Universidad, Zapopan',
    hours: [['Lunes a viernes', '9:00 – 18:00'], ['Sábado', '9:00 – 13:00']],
  },

  'despacho-de-abogados': {
    label: 'del despacho de abogados',
    title: 'Ibarra & Solís Abogados · Despacho jurídico en Guadalajara',
    font: 'classic',
    shape: 'square',
    hero: 'split',
    colors: { bg: '#f7f5f0', fg: '#14213d', accent: '#9a7b3f', accentFg: '#ffffff', band: '#14213d', bandFg: '#f7f5f0', soft: '#ebe6da' },
    name: 'Ibarra & Solís',
    tagline: 'Abogados',
    eyebrow: 'Despacho jurídico · Guadalajara',
    headline: 'Defendemos lo tuyo *con claridad y sin rodeos*.',
    lead: 'Asesoría en derecho familiar, civil, laboral y mercantil. Te decimos en la primera consulta qué opciones tienes, cuánto cuesta y cuánto puede tardar.',
    cta: 'Agenda tu primera consulta',
    ctaShort: 'Consulta',
    rating: '4.9',
    reviewCount: 97,
    heroImage: '1589829545856-d10d557cf95f',
    heroAlt: 'Estatua de la justicia con balanza',
    servicesTitle: 'Áreas de práctica',
    servicesLead: 'Primera consulta presencial o por videollamada. Honorarios por escrito desde el inicio.',
    services: [
      { icon: 'users', name: 'Derecho familiar', text: 'Divorcios, pensión alimenticia, guarda y custodia.' },
      { icon: 'home', name: 'Derecho civil', text: 'Contratos, arrendamiento, herencias y juicios sucesorios.' },
      { icon: 'briefcase', name: 'Derecho laboral', text: 'Despidos, demandas y defensa de empresas ante el tribunal laboral.' },
      { icon: 'scale', name: 'Derecho mercantil', text: 'Cobranza judicial, pagarés y constitución de sociedades.' },
      { icon: 'file', name: 'Contratos', text: 'Redacción y revisión de contratos para personas y empresas.' },
      { icon: 'shield', name: 'Amparos', text: 'Protección de tus derechos frente a actos de autoridad.' },
    ],
    about: {
      eyebrow: 'El despacho',
      title: 'Abogados que contestan el teléfono.',
      text: 'Fundado por los licenciados Daniel Ibarra y Mónica Solís, con más de 18 años de experiencia litigando en Jalisco. Cada asunto tiene un abogado responsable que te informa de cada avance.',
      images: ['1505664194779-8beaceb93744', '1450101499163-c8848c66ca85'],
      alts: ['Biblioteca jurídica', 'Firma de un documento legal'],
      stats: [['18', 'años litigando'], ['+900', 'asuntos atendidos'], ['4.9', 'en Google']],
    },
    steps: [
      { title: 'Cuéntanos tu caso', text: 'Escríbenos por WhatsApp y agendamos tu primera consulta.' },
      { title: 'Te damos opciones', text: 'Te explicamos rutas, tiempos y honorarios por escrito.' },
      { title: 'Te informamos siempre', text: 'Un abogado responsable te avisa de cada paso del asunto.' },
    ],
    reviewsTitle: 'Clientes que confiaron en nosotros',
    reviews: [
      { name: 'Sofía R.', text: 'Me explicaron mi divorcio paso por paso y siempre supe en qué iba. Muy humanos.' },
      { name: 'Grupo Textil Arce', text: 'Nos llevan los asuntos laborales desde hace años. Responden rápido y con soluciones.' },
      { name: 'Héctor V.', text: 'Recuperaron un adeudo que daba por perdido. Honorarios claros desde el principio.' },
    ],
    address: 'Av. Américas, col. Providencia, Guadalajara, Jal.',
    mapQuery: 'Av. Américas, Providencia, Guadalajara',
    hours: [['Lunes a viernes', '9:00 – 19:00'], ['Sábado', 'Con cita']],
  },

  floreria: {
    label: 'de la florería',
    title: 'Flor de Abril · Florería en Guadalajara con entrega el mismo día',
    font: 'serif',
    shape: 'round',
    hero: 'split',
    colors: { bg: '#fdf8f5', fg: '#2c2a26', accent: '#a83f5d', accentFg: '#ffffff', band: '#26352c', bandFg: '#fdf8f5', soft: '#f4e4e1' },
    servicesNav: 'Arreglos',
    name: 'Flor de Abril',
    tagline: 'Florería',
    eyebrow: 'Entrega el mismo día · Guadalajara',
    headline: 'Flores frescas que *dicen lo que sientes*.',
    lead: 'Ramos y arreglos hechos a mano cada mañana. Elige el tuyo, escríbenos la dedicatoria y lo entregamos hoy en Guadalajara, Zapopan y Tlaquepaque.',
    cta: 'Pide tu ramo por WhatsApp',
    ctaShort: 'Pedir',
    rating: '4.9',
    reviewCount: 231,
    heroImage: '1487530811176-3780de880c2d',
    heroAlt: 'Ramo de rosas y flores silvestres',
    servicesTitle: 'Un arreglo *para cada ocasión*.',
    servicesLead: 'Pide antes de las 3:00 p.m. y llega hoy. Te mandamos foto antes de salir.',
    services: [
      { icon: 'heart', name: 'Ramo de rosas', text: 'Doce rosas de tallo largo con follaje, envueltas en papel kraft y listón.', price: '$690' },
      { icon: 'sparkles', name: 'Ramo de temporada', text: 'Lo más fresco del día en los colores que tú prefieras.', price: '$550' },
      { icon: 'gem', name: 'Caja de flores', text: 'Rosas, lisianthus y hortensias en caja rígida con tarjeta escrita a mano.', price: '$890' },
      { icon: 'smile', name: 'Tulipanes', text: 'Veinte tulipanes importados en florero de cristal.', price: '$980' },
      { icon: 'shield', name: 'Arreglos fúnebres', text: 'Coronas y cruces con entrega directa en la funeraria, a cualquier hora.', price: '$1,450' },
      { icon: 'calendar', name: 'Bodas y eventos', text: 'Ramo de novia, centros de mesa y montaje. Cotización sin compromiso.' },
    ],
    about: {
      eyebrow: 'El taller',
      title: 'Cada ramo se arma a mano el día que se entrega.',
      text: 'Abril Cárdenas abrió la florería en 2014 con un puesto en el mercado. Hoy seis floristas compran la flor de madrugada, la cuidan y la arman por pedido, para que llegue abierta y dure más días.',
      images: ['1567696153798-9111f9cd3d0d', '1487070183336-b863922373d4'],
      alts: ['Ramo envuelto en papel kraft', 'Florería con arreglos en exhibición'],
      stats: [['2014', 'abrimos'], ['+9,000', 'entregas hechas'], ['4.9', 'en Google']],
    },
    gallery: [
      { id: '1563241527-3004b7be0ffd', alt: 'Arreglo de peonías y rosas' },
      { id: '1561181286-d3fee7d55364', alt: 'Tulipanes en florero' },
      { id: '1526047932273-341f2a7631f9', alt: 'Arreglo en forma de corazón' },
    ],
    reviewsTitle: 'Flores que hicieron el día',
    reviews: [
      { name: 'Daniela M.', text: 'Pedí a mediodía y a las cinco ya estaban con mi mamá. Me mandaron foto antes de entregarlas.' },
      { name: 'Eduardo T.', text: 'El ramo quedó idéntico al de la página y duró más de una semana. Ya son mi florería.' },
      { name: 'Karina S.', text: 'Hicieron las flores de mi boda y todos preguntaron por ellas. Puntuales y muy detallistas.' },
    ],
    address: 'Av. Libertad, col. Americana, Guadalajara, Jal.',
    mapQuery: 'Av. Libertad, Americana, Guadalajara',
    hours: [['Lunes a sábado', '8:00 – 20:00'], ['Domingo', '9:00 – 15:00']],
  },

  'academia-de-idiomas': {
    label: 'de la academia de idiomas',
    title: 'Puente Idiomas · Cursos de inglés y francés en Guadalajara',
    font: 'grotesk',
    shape: 'round',
    hero: 'full',
    colors: { bg: '#f7f7fb', fg: '#16182d', accent: '#3d3bd6', accentFg: '#ffffff', band: '#16182d', bandFg: '#f7f7fb', soft: '#e6e6f7', heroAccent: '#ffd166' },
    servicesNav: 'Cursos',
    name: 'Puente Idiomas',
    tagline: 'Inglés y francés',
    eyebrow: 'Inscripciones abiertas · Guadalajara',
    headline: 'Habla inglés *desde la primera clase*.',
    lead: 'Grupos de máximo ocho personas, maestros certificados y horarios que se acomodan a tu trabajo o escuela. Presencial o en línea.',
    cta: 'Agenda tu clase muestra gratis',
    ctaShort: 'Clase gratis',
    rating: '4.8',
    reviewCount: 164,
    heroImage: '1522202176988-66273c2fd55f',
    heroAlt: 'Alumnos platicando durante una clase',
    servicesTitle: 'Elige *tu curso*',
    servicesLead: 'Examen de ubicación sin costo. Empiezas en el nivel que te toca.',
    services: [
      { icon: 'users', name: 'Inglés para adultos', text: 'Conversación desde el primer día. Lunes y miércoles o sábados por la mañana.' },
      { icon: 'smile', name: 'Inglés para niños', text: 'De 6 a 12 años, con juegos, canciones y grupos por edad.' },
      { icon: 'zap', name: 'Curso intensivo', text: 'Dos horas diarias para avanzar un nivel completo en ocho semanas.' },
      { icon: 'file', name: 'Preparación TOEFL', text: 'Simulacros reales y plan de estudio según el puntaje que necesitas.' },
      { icon: 'briefcase', name: 'Inglés para empresas', text: 'Clases en tu oficina o en línea, con reportes de avance por persona.' },
      { icon: 'sparkles', name: 'Francés', text: 'Del nivel A1 al B2, con preparación para el examen DELF.' },
    ],
    about: {
      eyebrow: 'La academia',
      title: 'Grupos pequeños, para que todos hablen.',
      text: 'En un grupo de veinte casi nadie practica. Aquí son ocho como máximo, con maestros certificados que conocen tu nombre y tu avance. Si faltas, repones la clase sin costo.',
      images: ['1543269865-cbf427effbad', '1456513080510-7bf3a84b82f8'],
      alts: ['Alumnos practicando conversación', 'Cuaderno y libro de estudio'],
      stats: [['8', 'alumnos por grupo'], ['+2,400', 'egresados'], ['4.8', 'en Google']],
    },
    steps: [
      { title: 'Toma una clase', text: 'Escríbenos por WhatsApp y ven a una clase muestra gratis.' },
      { title: 'Conoce tu nivel', text: 'Haces un examen corto y te recomendamos grupo y horario.' },
      { title: 'Empieza a hablar', text: 'Te inscribes el mismo día y arrancas en el siguiente grupo.' },
    ],
    gallery: [
      { id: '1523240795612-9a054b0db644', alt: 'Trabajo en equipo' },
      { id: '1524178232363-1fb2b075b655', alt: 'Clase en el salón' },
      { id: '1434030216411-0b793f4b4173', alt: 'Estudio individual' },
    ],
    reviewsTitle: 'Alumnos que ya lo hablan',
    reviews: [
      { name: 'Valeria C.', text: 'Llevaba años estudiando y nunca hablaba. En seis meses tuve mi primera entrevista en inglés.' },
      { name: 'Omar P.', text: 'El horario de sábado me salvó. Los maestros te corrigen sin hacerte sentir mal.' },
      { name: 'Mónica L.', text: 'Mi hija de ocho años llega a la casa cantando en inglés. Muy buen ambiente.' },
    ],
    address: 'Av. Vallarta, col. Arcos Vallarta, Guadalajara, Jal.',
    mapQuery: 'Av. Vallarta, Arcos Vallarta, Guadalajara',
    hours: [['Lunes a viernes', '8:00 – 21:00'], ['Sábado', '8:00 – 14:00'], ['Domingo', 'Cerrado']],
  },

  boutique: {
    label: 'de la boutique',
    title: 'Casa Lino · Boutique de ropa en Guadalajara',
    font: 'classic',
    shape: 'square',
    hero: 'split',
    colors: { bg: '#faf7f2', fg: '#26211c', accent: '#8a5a3c', accentFg: '#ffffff', band: '#26211c', bandFg: '#faf7f2', soft: '#efe7db' },
    servicesNav: 'Colección',
    name: 'Casa Lino',
    tagline: 'Boutique',
    eyebrow: 'Nueva colección · Guadalajara',
    headline: 'Ropa que te queda bien *todos los días*.',
    lead: 'Piezas seleccionadas en tallas de la XS a la XL. Aparta la tuya por WhatsApp, pruébatela en la tienda o recíbela en tu casa.',
    cta: 'Aparta por WhatsApp',
    ctaShort: 'Apartar',
    rating: '4.8',
    reviewCount: 142,
    heroImage: '1490481651871-ab68de25d43d',
    heroAlt: 'Blusas y vestidos en tonos neutros',
    servicesTitle: 'Lo nuevo *de la semana*',
    servicesLead: 'Aparta con el 30% y liquida en 15 días. Envíos a todo México.',
    services: [
      { name: 'Vestido midi de lino', text: 'Corte suelto con bolsas. Arena, terracota y negro.', price: '$1,190' },
      { name: 'Blusa cruzada', text: 'Algodón ligero con lazo en la cintura. Blanco y olivo.', price: '$620' },
      { name: 'Pantalón palazzo', text: 'Tiro alto y caída amplia, con elástico en la espalda.', price: '$850' },
      { name: 'Saco oversize', text: 'Forrado, con hombro marcado. Para oficina o para cenar.', price: '$1,390' },
      { name: 'Conjunto de punto', text: 'Suéter y falda a juego, suaves y sin transparencias.', price: '$1,250' },
      { name: 'Accesorios', text: 'Bolsas, cinturones y joyería de diseñadoras tapatías.', price: 'Desde $290' },
    ],
    about: {
      eyebrow: 'La tienda',
      title: 'Pocas piezas de cada modelo, elegidas una por una.',
      text: 'Renata y Paula abrieron Casa Lino en 2018 para vestir a sus amigas. Traen modelos nuevos cada semana, en pocas piezas por talla, y te ayudan a armar el conjunto completo en la tienda o por mensaje.',
      images: ['1558769132-cb1aea458c5e', '1445205170230-053b83016050'],
      alts: ['Abrigos y suéteres en tonos tierra', 'Aparador de la tienda'],
      stats: [['2018', 'abrimos'], ['+40', 'modelos nuevos al mes'], ['4.8', 'en Google']],
    },
    gallery: [
      { id: '1567401893414-76b7b1e5a7a5', alt: 'Vestidos y blusas' },
      { id: '1496747611176-843222e1e57c', alt: 'Vestido floral' },
      { id: '1483985988355-763728e1935b', alt: 'Abrigos de temporada' },
    ],
    reviewsTitle: 'Clientas que vuelven',
    reviews: [
      { name: 'Andrea J.', text: 'Aparté por WhatsApp y fui por mi vestido el sábado. Me ayudaron a elegir la talla sin presión.' },
      { name: 'Gabriela N.', text: 'La calidad es la misma que se ve en las fotos. Me llegó a Colima en dos días.' },
      { name: 'Ximena R.', text: 'Siempre encuentro algo distinto y no se lo ves a todo el mundo. Mi tienda favorita.' },
    ],
    address: 'Av. Providencia, col. Providencia, Guadalajara, Jal.',
    mapQuery: 'Av. Providencia, Providencia, Guadalajara',
    hours: [['Lunes a sábado', '11:00 – 20:00'], ['Domingo', '12:00 – 17:00']],
  },

  'terraza-para-eventos': {
    label: 'de la terraza para eventos',
    title: 'Terraza Las Jacarandas · Eventos en Zapopan',
    font: 'classic',
    shape: 'round',
    hero: 'full',
    colors: { bg: '#fbf9f4', fg: '#23302a', accent: '#3f6b52', accentFg: '#ffffff', band: '#1d2a23', bandFg: '#fbf9f4', soft: '#e9efe6', heroAccent: '#f5d28a' },
    servicesNav: 'Paquetes',
    name: 'Las Jacarandas',
    tagline: 'Terraza y jardín',
    eyebrow: 'Hasta 150 invitados · Zapopan',
    headline: 'Tu fiesta al aire libre, *con todo resuelto*.',
    lead: 'Terraza con jardín, alberca y área techada para bodas, XV años, bautizos y cumpleaños. Tú traes a los invitados y nosotros dejamos todo listo.',
    cta: 'Consulta tu fecha',
    ctaShort: 'Reservar',
    rating: '4.8',
    reviewCount: 173,
    heroImage: '1527529482837-4698179dc6ce',
    heroAlt: 'Invitados brindando bajo luces colgantes',
    servicesTitle: 'Elige *tu paquete*',
    servicesLead: 'Aparta tu fecha con el 30%. El precio incluye mesas, sillas y estacionamiento.',
    services: [
      { icon: 'home', name: 'Solo la terraza', text: 'Ocho horas de uso, mesas y sillas para 60 personas, asador y alberca.', price: '$5,800' },
      { icon: 'smile', name: 'Fiesta infantil', text: 'Brincolín, mesa de dulces y decoración con el tema que elijas.', price: '$8,900' },
      { icon: 'utensils', name: 'Con banquete', text: 'Menú de tres tiempos o taquiza, meseros, loza y mantelería.', price: 'Desde $240 p/p' },
      { icon: 'gem', name: 'Bodas y XV años', text: 'Pista, iluminación, vals y montaje de ceremonia en el jardín.', price: 'Desde $38,000' },
      { icon: 'briefcase', name: 'Empresas', text: 'Comidas de fin de año, capacitaciones y convivios con factura.' },
      { icon: 'calendar', name: 'Entre semana', text: 'Desayunos, baby showers y despedidas con precio especial de lunes a jueves.', price: '$3,900' },
    ],
    about: {
      eyebrow: 'El lugar',
      title: 'Sombra de jacarandas, pasto y espacio para todos.',
      text: 'La familia Orozco abrió su jardín en 2015 para celebrar en familia. Hay cocina equipada, baños completos, área techada por si llueve y estacionamiento para 40 coches. Un encargado te acompaña todo el evento.',
      images: ['1519225421980-715cb0215aed', '1469371670807-013ccf25f16a'],
      alts: ['Mesas montadas con flores', 'Ceremonia en el jardín'],
      stats: [['150', 'invitados'], ['+900', 'eventos'], ['4.8', 'en Google']],
    },
    steps: [
      { title: 'Pregunta tu fecha', text: 'Escríbenos por WhatsApp el día y cuántos invitados esperas.' },
      { title: 'Conoce el lugar', text: 'Ven a verlo sin compromiso y arma tu paquete con nosotros.' },
      { title: 'Aparta y disfruta', text: 'Separas con el 30% y el día del evento llegas a celebrar.' },
    ],
    gallery: [
      { id: '1511795409834-ef04bbd61622', alt: 'Montaje de banquete' },
      { id: '1523438885200-e635ba2c371e', alt: 'Jardín para ceremonias' },
      { id: '1464366400600-7168b8af9bc3', alt: 'Área techada' },
    ],
    reviewsTitle: 'Celebraron con nosotros',
    reviews: [
      { name: 'Claudia B.', text: 'Hicimos los XV de mi hija y todo salió perfecto. El encargado estuvo al pendiente toda la noche.' },
      { name: 'Roberto M.', text: 'Muy limpio y más grande de lo que se ve. Empezó a llover y pasamos todos al área techada.' },
      { name: 'Paulina E.', text: 'Cotizaron por WhatsApp el mismo día y respetaron el precio. Repetimos para el bautizo.' },
    ],
    address: 'Av. Guadalupe, col. Jardines del Valle, Zapopan, Jal.',
    mapQuery: 'Av. Guadalupe, Jardines del Valle, Zapopan',
    hours: [['Visitas lunes a viernes', '10:00 – 18:00'], ['Eventos', 'Todos los días']],
  },

  veterinaria: {
    label: 'de la veterinaria',
    title: 'Veterinaria Cuatro Patas · Consultas y vacunas en Tlaquepaque',
    font: 'grotesk',
    shape: 'round',
    hero: 'split',
    colors: { bg: '#f6faf9', fg: '#14302f', accent: '#0f766e', accentFg: '#ffffff', band: '#14302f', bandFg: '#f6faf9', soft: '#ffeccf' },
    name: 'Cuatro Patas',
    tagline: 'Veterinaria',
    eyebrow: 'Urgencias 24 horas · Tlaquepaque',
    headline: 'Los cuidamos *como si fueran nuestros*.',
    lead: 'Consulta, vacunas, cirugía y estética para perros y gatos. Agenda por WhatsApp y te mandamos recordatorio de cada vacuna.',
    cta: 'Agenda su consulta',
    ctaShort: 'Agendar',
    rating: '4.9',
    reviewCount: 268,
    heroImage: '1628009368231-7bb7cfcb0def',
    heroAlt: 'Veterinaria revisando a un gato',
    servicesTitle: 'Todo lo que necesita, *cerca de casa*',
    servicesLead: 'Primera consulta de cachorro con cartilla de vacunación gratis.',
    services: [
      { icon: 'stethoscope', name: 'Consulta general', text: 'Revisión completa y explicación clara de lo que tiene y cuánto cuesta.', price: '$350' },
      { icon: 'shield', name: 'Vacunas', text: 'Esquema completo para perro y gato, con recordatorio por WhatsApp.', price: 'Desde $280' },
      { icon: 'heart', name: 'Cirugía y esterilización', text: 'Anestesia monitoreada y hospitalización el mismo día.' },
      { icon: 'sparkles', name: 'Estética y baño', text: 'Corte, baño medicado y limpieza de oídos. Con cita, sin esperas.', price: 'Desde $250' },
      { icon: 'zap', name: 'Urgencias', text: 'Médico de guardia las 24 horas, los 365 días del año.' },
      { icon: 'smile', name: 'Limpieza dental', text: 'Con ultrasonido y valoración previa, para perros y gatos.' },
    ],
    about: {
      eyebrow: 'Nosotros',
      title: 'Médicos que te explican y mascotas que llegan sin miedo.',
      text: 'La MVZ Laura Nuño fundó la clínica en 2011. Tenemos laboratorio, rayos X y un área separada para gatos, para que nadie se estrese. Guardamos su historial y te avisamos cuándo toca la siguiente vacuna.',
      images: ['1543466835-00a7907e9de1', '1573865526739-10659fec78a5'],
      alts: ['Perro sonriendo después de su consulta', 'Gato naranja descansando'],
      stats: [['+15', 'años cuidándolos'], ['+6,500', 'pacientes'], ['4.9', 'en Google']],
    },
    gallery: [
      { id: '1587300003388-59208cc962cb', alt: 'Pacientes felices' },
      { id: '1450778869180-41d0601e046e', alt: 'Perros y gatos' },
      { id: '1548199973-03cce0bbc87b', alt: 'Vida sana y activa' },
    ],
    reviewsTitle: 'Familias que confían en nosotros',
    reviews: [
      { name: 'Adriana V.', text: 'Mi perro se intoxicó a las dos de la mañana y nos atendieron de inmediato. Le salvaron la vida.' },
      { name: 'Luis F.', text: 'Me explicaron el tratamiento y el costo antes de empezar. Nada de sorpresas.' },
      { name: 'Teresa O.', text: 'Mi gata odia salir y aquí la trataron con toda la paciencia. El área de gatos es un acierto.' },
    ],
    address: 'Av. Revolución, col. Centro, Tlaquepaque, Jal.',
    mapQuery: 'Centro, San Pedro Tlaquepaque, Jalisco',
    hours: [['Lunes a sábado', '9:00 – 20:00'], ['Domingo', '10:00 – 14:00'], ['Urgencias', '24 horas']],
  },

  consultorio: {
    label: 'del consultorio',
    title: 'Centro Sereno · Psicología y fisioterapia en Guadalajara',
    font: 'serif',
    shape: 'round',
    hero: 'split',
    colors: { bg: '#f8f7f4', fg: '#2b2f3a', accent: '#4f6d8f', accentFg: '#ffffff', band: '#2b2f3a', bandFg: '#f8f7f4', soft: '#e4e9ee' },
    name: 'Centro Sereno',
    tagline: 'Psicología y fisioterapia',
    eyebrow: 'Citas esta semana · Guadalajara',
    headline: 'Un lugar para *sentirte mejor*.',
    lead: 'Terapia psicológica y fisioterapia con especialistas titulados. Sesiones presenciales o en línea, con horarios por la tarde y los sábados.',
    cta: 'Agenda tu primera sesión',
    ctaShort: 'Agendar',
    rating: '5.0',
    reviewCount: 94,
    heroImage: '1573497620053-ea5300f94f21',
    heroAlt: 'Conversación tranquila entre paciente y terapeuta',
    servicesTitle: 'En qué *te acompañamos*',
    servicesLead: 'Todo es confidencial. Te recomendamos al especialista según lo que necesitas.',
    services: [
      { icon: 'users', name: 'Terapia individual', text: 'Ansiedad, duelo, autoestima y estrés. Sesiones de 50 minutos.' },
      { icon: 'heart', name: 'Terapia de pareja', text: 'Un espacio neutral para comunicarse mejor y tomar decisiones.' },
      { icon: 'smile', name: 'Niños y adolescentes', text: 'Acompañamiento en la escuela, la conducta y los cambios en casa.' },
      { icon: 'zap', name: 'Fisioterapia', text: 'Dolor de espalda, cuello y rodilla con un plan por sesiones.' },
      { icon: 'shield', name: 'Rehabilitación', text: 'Recuperación después de una lesión o cirugía, paso a paso.' },
      { icon: 'calendar', name: 'Sesiones en línea', text: 'La misma atención desde tu casa, por videollamada.' },
    ],
    about: {
      eyebrow: 'El centro',
      title: 'Especialistas titulados, en un espacio tranquilo.',
      text: 'Somos cinco psicólogos y fisioterapeutas con cédula profesional. En la primera sesión te escuchamos, te explicamos cómo trabajamos y acordamos juntos cuántas sesiones conviene tener.',
      images: ['1493663284031-b7e3aefcae8e', '1519823551278-64ac92734fb1'],
      alts: ['Sala de consulta luminosa', 'Sesión de fisioterapia'],
      stats: [['5', 'especialistas'], ['+1,800', 'pacientes'], ['5.0', 'en Google']],
    },
    steps: [
      { title: 'Escríbenos', text: 'Cuéntanos por WhatsApp qué te gustaría trabajar.' },
      { title: 'Te recomendamos', text: 'Te decimos qué especialista y horario te conviene.' },
      { title: 'Empiezas', text: 'Confirmas tu sesión y te mandamos recordatorio un día antes.' },
    ],
    reviewsTitle: 'Lo que dicen nuestros pacientes',
    reviews: [
      { name: 'Alejandra P.', text: 'Llegué con mucha ansiedad y desde la primera sesión me sentí escuchada. Muy profesionales.' },
      { name: 'Gerardo L.', text: 'Seis sesiones de fisioterapia y volví a correr. Me explicaron cada ejercicio.' },
      { name: 'Susana D.', text: 'Agendé por WhatsApp y me dieron cita el sábado. El lugar es muy cómodo y privado.' },
    ],
    address: 'Av. Chapultepec, col. Lafayette, Guadalajara, Jal.',
    mapQuery: 'Lafayette, Guadalajara, Jalisco',
    hours: [['Lunes a viernes', '9:00 – 20:00'], ['Sábado', '9:00 – 15:00'], ['Domingo', 'Cerrado']],
  },
} satisfies Record<string, DemoSite>

export type DemoSlug = keyof typeof DEMO_SITES

export function isDemoSlug(slug: string): slug is DemoSlug {
  return Object.hasOwn(DEMO_SITES, slug)
}

/** WhatsApp link to imSoft that names the sample the visitor was looking at. */
export function demoWhatsAppHref(slug: DemoSlug): string {
  const text = `Hola imSoft, vi la página de ejemplo ${DEMO_SITES[slug].label} y me interesa una así para mi negocio.`
  return `https://wa.me/${IMSOFT_WHATSAPP}?text=${encodeURIComponent(text)}`
}

/** Unsplash photo URL at a given width. */
export function unsplash(id: string, width: number): string {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=75`
}

/** Splits a headline on *asterisks*: odd parts get the accent color. */
export function headlineParts(headline: string): string[] {
  return headline.split('*')
}
