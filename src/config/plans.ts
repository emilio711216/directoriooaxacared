
export type Periodicidad = 'mensual' | 'semestral' | 'anual';
export type PlanId = 'gratis' | 'bronce' | 'plata' | 'oro' | 'codapo' | 'trueque';

type Limits = {
  maxCategorias: number;
  maxSubcategorias: number;
  maxGallery: number;     // Fotos en galería
  maxTags: number;        // Etiquetas/keywords
  maxServicios: number;   // Servicios/Productos listados
};

type Features = {
  destacado: boolean;     // Distintivo visual + boost ranking
  calendario: boolean;    // Calendario de citas/reservas
  cupones: 'ilimitados';  // Por política actual (sin restricción)
  empleos: 'ilimitados';  // Por política actual (sin restricción)
  estadisticas: 'basicas' | 'mejoradas' | 'avanzadas';
  soporte: 'basico' | 'prioritario';
  bonus: string[];        // extras por plan
};

export type PlanDef = {
  id: PlanId;
  nombre: string;
  copy: string;
  precioMensual: number;     // MXN. Para CODAPO es precio con 25% desc. aplicado.
  periodicidadDescuentos: {  // Reglas globales de descuento
    semestral: number;       // 0.10 = 10% desc
    anual: number;           // 0.15 = 15% desc
  };
  limites: Limits;
  features: Features;
  rankingBoost: number;      // Peso para ordenar resultados (Oro/CODAPO > Plata > Bronce > Trueque > Gratis)
  notas?: string[];
};

// Descuentos globales (aplican a todos excepto Trueque y Gratis que no pagan)
export const DESCUENTOS = { semestral: 0.10, anual: 0.15 } as const;

export const PLANES: Record<PlanId, PlanDef> = {
  gratis: {
    id: 'gratis',
    nombre: 'Gratis',
    copy: 'Empieza sin costo. Publica tu perfil, fotos básicas y etiquetas clave. Renueva cada 30 días con un clic (te avisamos por WhatsApp/Telegram).',
    precioMensual: 0,
    periodicidadDescuentos: DESCUENTOS,
    limites: {
      maxCategorias: 1,
      maxSubcategorias: 3,
      maxGallery: 2,
      maxTags: 5,
      maxServicios: 5,
    },
    features: {
      destacado: false,
      calendario: false,
      cupones: 'ilimitados',
      empleos: 'ilimitados',
      estadisticas: 'basicas',
      soporte: 'basico',
      bonus: [
        'Renovación manual cada 30 días',
        'Recordatorios por WhatsApp/Telegram antes de expirar',
      ],
    },
    rankingBoost: 0,
    notas: [
      'Debe presionar “Renovar plan” para mantener visibilidad mensual.',
      'Ideal para comenzar: visibilidad básica y sin costo.',
    ],
  },

  bronce: {
    id: 'bronce',
    nombre: 'Bronce',
    copy: 'Da el salto a destacado. Más fotos, más etiquetas y prioridad sobre perfiles gratuitos.',
    precioMensual: 99,
    periodicidadDescuentos: DESCUENTOS,
    limites: {
      maxCategorias: 2,
      maxSubcategorias: 6,
      maxGallery: 6,
      maxTags: 10,
      maxServicios: 10,
    },
    features: {
      destacado: true,
      calendario: false,
      cupones: 'ilimitados',
      empleos: 'ilimitados',
      estadisticas: 'mejoradas',
      soporte: 'basico',
      bonus: [
        'Sello de negocio destacado en listados',
        'Prioridad sobre Gratis en búsquedas',
      ],
    },
    rankingBoost: 1,
  },

  plata: {
    id: 'plata',
    nombre: 'Plata',
    copy: 'Multiplica tu alcance con más categorías y estadísticas mejoradas. Soporte prioritario.',
    precioMensual: 149,
    periodicidadDescuentos: DESCUENTOS,
    limites: {
      maxCategorias: 3,
      maxSubcategorias: 10,
      maxGallery: 10,
      maxTags: 15,
      maxServicios: 15,
    },
    features: {
      destacado: true,
      calendario: false,
      cupones: 'ilimitados',
      empleos: 'ilimitados',
      estadisticas: 'mejoradas',
      soporte: 'prioritario',
      bonus: [
        'Mayor exposición en el buscador',
        'Módulo de estadísticas mejoradas (clics, llamadas, mapa)',
      ],
    },
    rankingBoost: 2,
  },

  oro: {
    id: 'oro',
    nombre: 'Oro',
    copy: 'El plan completo: Calendario de citas/reservas con notificaciones, estadísticas avanzadas y máxima visibilidad.',
    precioMensual: 199,
    periodicidadDescuentos: DESCUENTOS,
    limites: {
      maxCategorias: 4,
      maxSubcategorias: 15,
      maxGallery: 15,
      maxTags: 20,
      maxServicios: 20,
    },
    features: {
      destacado: true,
      calendario: true,
      cupones: 'ilimitados',
      empleos: 'ilimitados',
      estadisticas: 'avanzadas',
      soporte: 'prioritario',
      bonus: [
        'Calendario con notificaciones por Telegram',
        'Posición superior en listados y sugerencias',
        'Acceso temprano a funciones beta',
      ],
    },
    rankingBoost: 3,
  },

  codapo: {
    id: 'codapo',
    nombre: 'CODAPO',
    copy: 'Lo mejor de Oro con 25% de descuento para aliados. Mismas funciones, precio preferencial.',
    precioMensual: 149.25,
    periodicidadDescuentos: DESCUENTOS,
    limites: {
      maxCategorias: 4,
      maxSubcategorias: 15,
      maxGallery: 15,
      maxTags: 20,
      maxServicios: 20,
    },
    features: {
      destacado: true,
      calendario: true,
      cupones: 'ilimitados',
      empleos: 'ilimitados',
      estadisticas: 'avanzadas',
      soporte: 'prioritario',
      bonus: [
        'Beneficio especial para aliados CODAPO (25% desc.)',
        'Calendario + notificaciones',
        'Exposición premium en búsquedas',
      ],
    },
    rankingBoost: 3,
    notas: [
      'Plan administrado directamente por Oaxaca Red.',
    ],
  },

  trueque: {
    id: 'trueque',
    nombre: 'Trueque',
    copy: 'Intercambia producto o servicio por visibilidad. Vigencia de 3 meses por ciclo. Sujeto a validación administrativa.',
    precioMensual: 0,
    periodicidadDescuentos: DESCUENTOS,
    limites: {
      maxCategorias: 2,
      maxSubcategorias: 6,
      maxGallery: 6,
      maxTags: 10,
      maxServicios: 10,
    },
    features: {
      destacado: false,
      calendario: false,
      cupones: 'ilimitados',
      empleos: 'ilimitados',
      estadisticas: 'basicas',
      soporte: 'basico',
      bonus: [
        'Vigencia de 3 meses por ciclo de intercambio',
        'Revisión y validación administrativa',
      ],
    },
    rankingBoost: 1,
    notas: [
      'Al seleccionar Trueque, se debe indicar: “producto” o “servicio” ofrecido a cambio y su descripción.',
      'Se genera notificación al admin y registro en el panel especial de Trueque.',
    ],
  },
};

// Cálculo del total con descuentos (no aplica a Gratis/Trueque)
export function calcularTotal(plan: PlanId, periodo: Periodicidad): number {
  const p = PLANES[plan];
  if (!p || p.precioMensual === 0) return 0;
  const base = p.precioMensual;
  if (periodo === 'mensual') return base;
  if (periodo === 'semestral') return +(base * 6 * (1 - DESCUENTOS.semestral)).toFixed(2);
  if (periodo === 'anual')     return +(base * 12 * (1 - DESCUENTOS.anual)).toFixed(2);
  return base;
}
