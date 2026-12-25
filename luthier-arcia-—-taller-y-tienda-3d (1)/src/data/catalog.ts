export type FinishId = 'sunburst' | 'ebony' | 'natural';
export type CatalogCategory = 'taller' | 'guitarras' | 'repuestos';
export type DeliveryOption = 'ciudad' | 'interior' | 'taller';
export type PaymentMethod = 'Yappy' | 'Tarjeta' | 'Efectivo';

export interface FinishMeta {
  id: FinishId;
  name: string;
  swatch: string;
  subtitle: string;
}

export interface CatalogItem {
  id: string;
  code: string;
  category: CatalogCategory;
  name: string;
  shortName: string;
  price: number;
  compareAtPrice?: number;
  conditionLabel: string;
  summary: string;
  turnaround: string;
  warranty: string;
  specs: { label: string; value: string }[];
  scale: number;
  supportsFinish: boolean;
}

export interface ShowcaseStage {
  id: string;
  src: string;
  alt: string;
  chapter: string;
  title: string;
  sub: string;
}

export interface Testimonial {
  id: string;
  author: string;
  initials: string;
  instrument: string;
  service: string;
  dateLabel: string;
  quote: string;
}

export interface AuctionItem {
  id: string;
  title: string;
  condition: string;
  startingBid: number;
  notes: string;
}

export const PROMO_CODE_FIRST_ORDER = 'ARCIA-10' as const;
export const PROMO_DISCOUNT_RATE = 0.1;

export const ASSETS = {
  heroGuitar: '/src/assets/images/luthier_hero_guitar_1798098010828.jpg',
  benchCalibration: '/src/assets/images/jose_arcia_bench_calibration_1798232746348.jpg',
  joseTuning: '/src/assets/images/jose_arcia_guitar_tuning_1798232747023.jpg',
  mirrorPolish: '/src/assets/images/luthier_mirror_polish_1798098010837.jpg',
  electronicsCraft: '/src/assets/images/luthier_electronics_craft_1798098012664.jpg',
  fretboardBefore: '/src/assets/images/luthier_fretboard_before_1798098012470.jpg',
  fretboardAfter: '/src/assets/images/luthier_fretboard_after_1798098013046.jpg',
} as const;

export const CONTACT_INFO = {
  luthierName: 'José Arcia',
  brandName: 'Luthier Arcia',
  city: 'Ciudad de Panamá',
  hours: 'Lun–Sáb 9:00 a.m. – 6:00 p.m.',
  whatsappNumber: '50764537911',
  whatsappDisplay: '+507 6453-7911',
  instagramHandle: '@Luthier_arcia',
  instagramUrl: 'https://www.instagram.com/Luthier_arcia/',
  freeDeliveryMin: 15,
} as const;

export const FINISH_OPTIONS: FinishMeta[] = [
  {
    id: 'sunburst',
    name: 'Sunburst Clásico',
    swatch: '#9B5624',
    subtitle: 'Arce flameado tabaco con laca espejo',
  },
  {
    id: 'ebony',
    name: 'Ébano Nocturno',
    swatch: '#1F1E1C',
    subtitle: 'Acabado satinado oscuro de estudio',
  },
  {
    id: 'natural',
    name: 'Abeto Natural',
    swatch: '#D1B184',
    subtitle: 'Madera cálida sellada en carnaúba',
  },
];

export const FINISH_BY_ID: Record<FinishId, FinishMeta> = {
  sunburst: FINISH_OPTIONS[0],
  ebony: FINISH_OPTIONS[1],
  natural: FINISH_OPTIONS[2],
};

export const SHOWCASE_STAGES: ShowcaseStage[] = [
  {
    id: 'calibracion',
    src: ASSETS.benchCalibration,
    alt: 'Banco de luthería de José Arcia calibrando la curvatura del mástil con calibradores de precisión',
    chapter: '01 · Banco de Luthería',
    title: 'Calibración al milímetro',
    sub: 'Ajuste de alma, acción cómoda sin trasteos y octavación exacta en cada cuerda.',
  },
  {
    id: 'pulido',
    src: ASSETS.mirrorPolish,
    alt: 'Acercamiento a un cuerpo de guitarra Sunburst con pulido espejo y cera de carnaúba',
    chapter: '02 · Restauración Estética',
    title: 'Pulido espejo y carnaúba',
    sub: 'Eliminación de marcas superficiales, brillo profundo y sellado manual protector.',
  },
  {
    id: 'electronica',
    src: ASSETS.electronicsCraft,
    alt: 'Cavidad electrónica de guitarra blindada en cobre con potenciómetros 500k y soldadura de precisión',
    chapter: '03 · Electrónica y Blindaje',
    title: 'Señal limpia sin ruidos',
    sub: 'Blindaje en cobre, limpieza de selectores y potenciómetros 250k/500k de estudio.',
  },
  {
    id: 'diapason',
    src: ASSETS.fretboardAfter,
    alt: 'Diapasón de palisandro hidratado con trastes coronados y cuerdas nuevas recién instaladas',
    chapter: '04 · Trastes y Diapasón',
    title: 'Tacto suave de escenario',
    sub: 'Hidratación profunda de palisandro y coronado de trastes para máxima comodidad.',
  },
];

export const CATALOG_ITEMS: CatalogItem[] = [
  {
    id: 'taller-integral-360',
    code: 'T03',
    category: 'taller',
    name: 'Mantenimiento Integral 360°',
    shortName: 'Integral 360°',
    price: 50,
    compareAtPrice: 65,
    conditionLabel: 'Servicio Insignia · Más pedido',
    summary:
      'Calibración completa de alma, altura de cuerdas y quintaje exacto + limpieza electrónica sin ruidos + pulido e hidratación de diapasón.',
    turnaround: '24–48 horas hábiles',
    warranty: '7 días de garantía de taller',
    scale: 1.0,
    supportsFinish: false,
    specs: [
      { label: 'Incluye', value: 'Calibración + Electrónica + Pulido' },
      { label: 'Plazo de entrega', value: '24–48 horas hábiles' },
      { label: 'Delivery Ciudad de Panamá', value: 'Gratis incluido' },
    ],
  },
  {
    id: 'taller-calibracion',
    code: 'T01',
    category: 'taller',
    name: 'Calibración de Guitarra y Bajo',
    shortName: 'Calibración',
    price: 15,
    conditionLabel: 'Taller Oficial',
    summary:
      'Ajuste con regla milimétrica de altura de cuerdas, octavación y quintaje, ajuste de alma y afinación estable sin trasteos.',
    turnaround: '24 horas hábiles',
    warranty: '7 días de garantía de taller',
    scale: 0.94,
    supportsFinish: false,
    specs: [
      { label: 'Ajustes', value: 'Alma, acción y quintaje exacto' },
      { label: 'Plazo de entrega', value: '24 horas hábiles' },
      { label: 'Delivery Ciudad de Panamá', value: 'Gratis incluido' },
    ],
  },
  {
    id: 'taller-pulido-basico',
    code: 'T02',
    category: 'taller',
    name: 'Pulido Básico y Limpieza',
    shortName: 'Pulido Básico',
    price: 35,
    conditionLabel: 'Taller Oficial',
    summary:
      'Pulido manual con paño de microfibra y compuesto renovador que elimina marcas leves y devuelve el brillo limpio a tu instrumento.',
    turnaround: '24–48 horas hábiles',
    warranty: '7 días de garantía de taller',
    scale: 0.97,
    supportsFinish: false,
    specs: [
      { label: 'Acabado', value: 'Compuesto renovador + microfibra' },
      { label: 'Plazo de entrega', value: '24–48 horas hábiles' },
      { label: 'Delivery Ciudad de Panamá', value: 'Gratis incluido' },
    ],
  },
  {
    id: 'taller-pulido-espejo',
    code: 'T04',
    category: 'taller',
    name: 'Pulido Espejo + Calibración + Encerado',
    shortName: 'Pulido Espejo',
    price: 75,
    conditionLabel: 'Restauración Profunda',
    summary:
      'Restauración estética con pulido espejo, hidratación profunda de diapasón, calibración milimétrica completa y sellado en cera de carnaúba.',
    turnaround: '48 horas hábiles',
    warranty: '7 días de garantía de taller',
    scale: 1.04,
    supportsFinish: false,
    specs: [
      { label: 'Sellado', value: 'Cera de carnaúba + brillo espejo' },
      { label: 'Plazo de entrega', value: '48 horas hábiles' },
      { label: 'Delivery Ciudad de Panamá', value: 'Gratis incluido' },
    ],
  },
  {
    id: 'guitarra-strat-hss',
    code: 'G01',
    category: 'guitarras',
    name: 'Stratocaster HSS Sunburst (Nueva)',
    shortName: 'Stratocaster HSS',
    price: 295,
    conditionLabel: 'Nueva · Calibración incluida',
    summary:
      'Instrumento totalmente nuevo de paquete con configuración versátil HSS (humbucker + 2 single coils), entregado calibrado en banco.',
    turnaround: 'Entrega hoy en Ciudad de Panamá',
    warranty: 'Calibración y respaldo José Arcia',
    scale: 1.02,
    supportsFinish: true,
    specs: [
      { label: 'Pastillas', value: 'HSS (Humbucker + 2 Single Coils)' },
      { label: 'Preparación', value: 'Calibrada en taller antes de entrega' },
      { label: 'Delivery', value: 'Gratis en Ciudad de Panamá' },
    ],
  },
  {
    id: 'guitarra-electroacustica',
    code: 'G02',
    category: 'guitarras',
    name: 'Electroacústica Cutaway con Afinador',
    shortName: 'Electroacústica',
    price: 215,
    conditionLabel: 'Nueva · Calibración incluida',
    summary:
      'Tapa de abeto resonante, preamplificador lateral activo y afinador digital integrado. Ajustada en taller para acción cómoda.',
    turnaround: 'Entrega hoy en Ciudad de Panamá',
    warranty: 'Calibración y respaldo José Arcia',
    scale: 0.96,
    supportsFinish: true,
    specs: [
      { label: 'Electrónica', value: 'Preamplificador lateral + afinador' },
      { label: 'Tapa', value: 'Abeto con cutaway ergonómico' },
      { label: 'Delivery', value: 'Gratis en Ciudad de Panamá' },
    ],
  },
  {
    id: 'guitarra-lespaul-vintage',
    code: 'G03',
    category: 'guitarras',
    name: 'Estilo Les Paul Vintage Burst',
    shortName: 'Les Paul Burst',
    price: 260,
    conditionLabel: 'Seminueva Certificada',
    summary:
      'Doble humbucker cromada, trastes nivelados y pulidos, electrónica limpia sin ruidos y juego de cuerdas nuevas instaladas.',
    turnaround: 'Entrega hoy en Ciudad de Panamá',
    warranty: 'Certificada en banco de luthería',
    scale: 1.0,
    supportsFinish: true,
    specs: [
      { label: 'Pastillas', value: 'Doble Humbucker cromada' },
      { label: 'Trastes', value: 'Nivelados y pulidos en banco' },
      { label: 'Delivery', value: 'Gratis en Ciudad de Panamá' },
    ],
  },
  {
    id: 'bajo-4-cuerdas',
    code: 'G04',
    category: 'guitarras',
    name: 'Bajo Eléctrico 4 Cuerdas Sunburst',
    shortName: 'Bajo 4 Cuerdas',
    price: 245,
    conditionLabel: 'Seminuevo Certificado',
    summary:
      'Revisado al 100 % en banco: alma ajustada, acción baja sin trasteos, gran sustain y potenciómetros silenciosos.',
    turnaround: 'Entrega hoy en Ciudad de Panamá',
    warranty: 'Certificado en banco de luthería',
    scale: 1.05,
    supportsFinish: true,
    specs: [
      { label: 'Configuración', value: '4 cuerdas · Acción baja sin trasteo' },
      { label: 'Electrónica', value: 'Potenciómetros limpios y silenciosos' },
      { label: 'Delivery', value: 'Gratis en Ciudad de Panamá' },
    ],
  },
  {
    id: 'repuesto-potenciometros',
    code: 'R05',
    category: 'repuestos',
    name: 'Potenciómetros Volumen / Tono (250k y 500k)',
    shortName: 'Potenciómetros',
    price: 5,
    conditionLabel: 'Repuesto Nuevo',
    summary:
      'Potenciómetros metálicos nuevos con eje estriado, tuerca y arandela de presión para guitarra o bajo, giro suave sin ruidos.',
    turnaround: 'Disponible en stock',
    warranty: 'Instalación opcional en taller',
    scale: 0.92,
    supportsFinish: false,
    specs: [
      { label: 'Valores', value: '250k (Single Coil) / 500k (Humbucker)' },
      { label: 'Incluye', value: 'Tuerca y arandela de presión' },
      { label: 'Envío', value: 'Gratis al sumar $15 o más' },
    ],
  },
  {
    id: 'repuesto-clavijas',
    code: 'R06',
    category: 'repuestos',
    name: 'Clavijas de Afinación Cromadas Selladas',
    shortName: 'Clavijas Selladas',
    price: 5,
    conditionLabel: 'Repuesto Nuevo',
    summary:
      'Clavijas blindadas de alta precisión con engranaje suave para mantener tu guitarra afinada sesión tras sesión.',
    turnaround: 'Disponible en stock',
    warranty: 'Instalación opcional en taller',
    scale: 0.92,
    supportsFinish: false,
    specs: [
      { label: 'Acabado', value: 'Cromado sellado de precisión' },
      { label: 'Compatibilidad', value: 'Guitarra eléctrica y acústica' },
      { label: 'Envío', value: 'Gratis al sumar $15 o más' },
    ],
  },
  {
    id: 'repuesto-cuerdas',
    code: 'R08',
    category: 'repuestos',
    name: 'Juego de Cuerdas Nuevas',
    shortName: 'Juego de Cuerdas',
    price: 5,
    conditionLabel: 'Eléctrica · Acústica · Bajo',
    summary:
      'Encordado completo nuevo entorchado en níquel o bronce con excelente brillo, entonación precisa y tacto cómodo.',
    turnaround: 'Disponible en stock',
    warranty: 'Instalación disponible en taller',
    scale: 0.92,
    supportsFinish: false,
    specs: [
      { label: 'Material', value: 'Entorchado en níquel / bronce' },
      { label: 'Instrumentos', value: 'Guitarra eléctrica, acústica o bajo' },
      { label: 'Envío', value: 'Gratis al sumar $15 o más' },
    ],
  },
  {
    id: 'repuesto-tornillos',
    code: 'R07',
    category: 'repuestos',
    name: 'Set de Tornillos y Resortes Inoxidables',
    shortName: 'Tornillos y Resortes',
    price: 5,
    conditionLabel: 'Herrajes de Taller',
    summary:
      'Tornillos inoxidables para pickguard, montaje de pastillas con resortes, placa de mástil, puente y placa de jack.',
    turnaround: 'Disponible en stock',
    warranty: 'Acero inoxidable de alta duración',
    scale: 0.92,
    supportsFinish: false,
    specs: [
      { label: 'Material', value: 'Acero inoxidable' },
      { label: 'Uso', value: 'Pickguard, pastillas, puente y jack' },
      { label: 'Envío', value: 'Gratis al sumar $15 o más' },
    ],
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 'ricardo-morales',
    author: 'Ricardo Morales',
    initials: 'RM',
    instrument: 'Bajo Fender Jazz Bass',
    service: 'Calibración y limpieza',
    dateLabel: 'Verificado · Ciudad de Panamá',
    quote:
      'Excelente trabajo de José Arcia. Dejó la acción súper cómoda, octavación exacta y sin ningún trasteo.',
  },
  {
    id: 'valeria-castillo',
    author: 'Valeria Castillo',
    initials: 'VC',
    instrument: 'Guitarra Stratocaster',
    service: 'Paquete Completo $50',
    dateLabel: 'Verificado · Ciudad de Panamá',
    quote:
      'Tenía ruido en el selector y las cuerdas altísimas. Quedó impecable y con el delivery gratis en la ciudad fue comodísimo.',
  },
];

export const SUPPORTED_BRANDS = [
  'Fender',
  'Gibson',
  'Ibanez',
  'Yamaha',
  'Taylor',
  'Epiphone',
  'PRS',
  'Marshall',
];

export const LIVE_AUCTIONS: AuctionItem[] = [
  {
    id: 'subasta-strat-hss',
    title: 'Stratocaster HSS Sunburst · Calibrada',
    condition: 'Nueva de paquete · Revisada en banco',
    startingBid: 230,
    notes: 'Incluye calibración de alma y quintaje exacto.',
  },
  {
    id: 'subasta-lespaul-burst',
    title: 'Estilo Les Paul Vintage Burst',
    condition: 'Seminueva certificada',
    startingBid: 195,
    notes: 'Trastes nivelados, electrónica limpia y cuerdas nuevas.',
  },
  {
    id: 'subasta-bajo-4',
    title: 'Bajo Eléctrico 4 Cuerdas Sunburst',
    condition: 'Seminuevo certificado',
    startingBid: 185,
    notes: 'Acción baja sin trasteo, ideal para estudio o tarima.',
  },
];
