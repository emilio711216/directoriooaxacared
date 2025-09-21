
export type Periodicidad = 'mensual' | 'semestral' | 'anual';
export type PlanId = 'gratis' | 'bronce' | 'plata' | 'oro' | 'trueque';

export type PlanFeatureDef = {
  // General
  categoriasPermitidas: number;
  // Features
  accesoRedesSociales: boolean;
  apareceEnBuscador: boolean;
  cuponPromocion: boolean;
  accesoCalendarioSalud: boolean;
  accesoCalendarioEventos: boolean;
  publicacionDestacada: boolean;
  botonContactoDirecto: boolean;
  maxImagenes: number;
  // Extras del sistema anterior
  soporte: 'basico' | 'prioritario';
  estadisticas: 'basicas' | 'mejoradas' | 'avanzadas';
  calendarioReservas: boolean;
};

export type PlanDef = {
  id: PlanId;
  nombre: string;
  copy: string;
  precioMensual: number;
  rankingBoost: number;
  features: PlanFeatureDef;
  descripcion: string;
  btnText: string;
  btnVariant: 'default' | 'secondary' | 'outline' | 'destructive' | 'ghost' | 'link';
  limites: { // Added for new registration form logic
    maxSubcategorias: number;
    maxTags: number;
    maxServicios: number;
    maxGallery: number;
    calendario: boolean;
    destacado: boolean;
  };
};

export const DESCUENTOS = { semestral: 0.1, anual: 0.15 } as const;

export const PLANES: Record<PlanId, PlanDef> = {
  gratis: {
    id: 'gratis',
    nombre: 'Gratis',
    copy: 'Ideal para probar la plataforma. Visibilidad básica para empezar.',
    precioMensual: 0,
    rankingBoost: 0,
    features: {
      categoriasPermitidas: 2,
      accesoRedesSociales: false,
      apareceEnBuscador: true,
      cuponPromocion: false,
      accesoCalendarioSalud: false,
      accesoCalendarioEventos: false,
      publicacionDestacada: false,
      botonContactoDirecto: true,
      maxImagenes: 1,
      // old system compat
      soporte: 'basico',
      estadisticas: 'basicas',
      calendarioReservas: false,
    },
    limites: {
        maxSubcategorias: 3,
        maxTags: 5,
        maxServicios: 5,
        maxGallery: 1,
        calendario: false,
        destacado: false,
    },
    descripcion: 'Empieza sin costo. Publica tu perfil con información esencial. Ideal para familiarizarte con la plataforma. Deberás renovar manualmente cada mes para mantener tu negocio visible.',
    btnText: 'Comenzar gratis',
    btnVariant: 'outline',
  },
  bronce: {
    id: 'bronce',
    nombre: 'Bronce',
    copy: 'Da el primer paso para destacar. Conecta tus redes y amplía tu alcance.',
    precioMensual: 99,
    rankingBoost: 1,
    features: {
      categoriasPermitidas: 3,
      accesoRedesSociales: true,
      apareceEnBuscador: true,
      cuponPromocion: false,
      accesoCalendarioSalud: false,
      accesoCalendarioEventos: false,
      publicacionDestacada: false,
      botonContactoDirecto: true,
      maxImagenes: 3,
      // old system compat
      soporte: 'basico',
      estadisticas: 'basicas',
      calendarioReservas: false,
    },
     limites: {
        maxSubcategorias: 6,
        maxTags: 10,
        maxServicios: 10,
        maxGallery: 3,
        calendario: false,
        destacado: false,
    },
    descripcion: 'Aumenta tu visibilidad. Conecta tus redes sociales para que más clientes te encuentren y muestra más imágenes de lo que ofreces.',
    btnText: 'Contratar Bronce',
    btnVariant: 'secondary',
  },
  plata: {
    id: 'plata',
    nombre: 'Plata',
    copy: 'La opción balanceada. Publicaciones destacadas y herramientas de promoción.',
    precioMensual: 149,
    rankingBoost: 2,
    features: {
      categoriasPermitidas: 4,
      accesoRedesSociales: true,
      apareceEnBuscador: true,
      cuponPromocion: true,
      accesoCalendarioSalud: true,
      accesoCalendarioEventos: true,
      publicacionDestacada: true,
      botonContactoDirecto: true,
      maxImagenes: 6,
      // old system compat
      soporte: 'prioritario',
      estadisticas: 'mejoradas',
      calendarioReservas: false,
    },
     limites: {
        maxSubcategorias: 10,
        maxTags: 15,
        maxServicios: 15,
        maxGallery: 6,
        calendario: true,
        destacado: true,
    },
    descripcion: 'Ideal para crecer. Aparece como "destacado" en los listados, crea cupones de descuento y accede a calendarios de salud y eventos para atraer más público.',
    btnText: 'Contratar Plata',
    btnVariant: 'default',
  },
  oro: {
    id: 'oro',
    nombre: 'Oro',
    copy: 'Máxima visibilidad y todas las herramientas para el éxito de tu negocio.',
    precioMensual: 199,
    rankingBoost: 3,
    features: {
      categoriasPermitidas: 5,
      accesoRedesSociales: true,
      apareceEnBuscador: true,
      cuponPromocion: true,
      accesoCalendarioSalud: true,
      accesoCalendarioEventos: true,
      publicacionDestacada: true,
      botonContactoDirecto: true,
      maxImagenes: 10,
      // old system compat
      soporte: 'prioritario',
      estadisticas: 'avanzadas',
      calendarioReservas: true,
    },
     limites: {
        maxSubcategorias: 15,
        maxTags: 20,
        maxServicios: 20,
        maxGallery: 10,
        calendario: true,
        destacado: true,
    },
    descripcion: 'El paquete definitivo. Obtén la máxima exposición, sube más imágenes que nunca, y utiliza todas las herramientas de promoción y gestión que Oaxaca Red ofrece.',
    btnText: 'Contratar Oro',
    btnVariant: 'default',
  },
  trueque: {
    id: 'trueque',
    nombre: 'Trueque',
    copy: 'Intercambia tus productos o servicios por visibilidad en nuestra red.',
    precioMensual: 0,
    rankingBoost: 1,
    features: {
      categoriasPermitidas: 3,
      accesoRedesSociales: true,
      apareceEnBuscador: true,
      cuponPromocion: false,
      accesoCalendarioSalud: false,
      accesoCalendarioEventos: false,
      publicacionDestacada: false,
      botonContactoDirecto: true,
      maxImagenes: 4,
      // old system compat
      soporte: 'basico',
      estadisticas: 'basicas',
      calendarioReservas: false,
    },
     limites: {
        maxSubcategorias: 6,
        maxTags: 10,
        maxServicios: 10,
        maxGallery: 4,
        calendario: false,
        destacado: false,
    },
    descripcion: 'Una opción colaborativa. Ofrece tus productos o servicios a la comunidad a cambio de 3 meses de visibilidad. Sujeto a revisión y acuerdo mutuo.',
    btnText: 'Solicitar Revisión',
    btnVariant: 'default', // Se usará un color verde personalizado
  },
};


// Para compatibilidad con el formulario de registro existente, 
// mantenemos una versión simplificada de los límites.
// A futuro, el formulario debería leer directamente de PlanFeatureDef.
export const PLAN_LIMITS_LEGACY = {
  gratis: { maxSubcategorias: 3, maxTags: 5, maxServicios: 5 },
  bronce: { maxSubcategorias: 6, maxTags: 10, maxServicios: 10 },
  plata: { maxSubcategorias: 10, maxTags: 15, maxServicios: 15 },
  oro: { maxSubcategorias: 15, maxTags: 20, maxServicios: 20 },
  trueque: { maxSubcategorias: 6, maxTags: 10, maxServicios: 10 },
  codapo: { maxSubcategorias: 15, maxTags: 20, maxServicios: 20 },
}

export function calcularTotal(planId: PlanId, periodo: Periodicidad): number {
  const p = PLANES[planId];
  if (!p || p.precioMensual === 0) return 0;
  const base = p.precioMensual;
  if (periodo === 'mensual') return base;
  if (periodo === 'semestral') return +(base * 6 * (1 - DESCUENTOS.semestral)).toFixed(2);
  if (periodo === 'anual') return +(base * 12 * (1 - DESCUENTOS.anual)).toFixed(2);
  return base;
}
