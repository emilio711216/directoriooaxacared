
import { z } from 'zod';
import { PLANES, type PlanId } from '@/config/plans';
import { REQUIRES_PROFESSIONAL_INFO } from '@/lib/data/categorias-oax';

const professionalInfoSchema = z.object({
  cedula: z.string().regex(/^\d{7,10}$/, "La cédula debe tener entre 7 y 10 dígitos.").optional().or(z.literal('')),
  isPasante: z.boolean().default(false),
  institution: z.string().optional(),
  pasantiaYear: z.coerce.number().optional(),
  isOrganization: z.boolean().default(false),
});

export const calendarSettingsSchema = z.object({
  type: z.enum(['disabled', 'appointments', 'reservations']).default('disabled'),
  // Appointment settings
  slotDuration: z.number().min(15).max(240).default(30), // Duración en minutos
  appointmentTypes: z.array(z.object({ value: z.string().min(1, "El nombre del tipo de cita no puede estar vacío.") })).optional(),
  paymentPolicy: z.string().max(500, "La política de pago es muy larga.").optional(),
  // Reservation settings
  reservationDuration: z.number().min(30).max(300).default(120),
  reservationTypes: z.array(z.object({ 
    name: z.string().min(1, "El nombre del tipo de reserva no puede estar vacío."),
    duration: z.number().min(30, "La duración debe ser de al menos 30 minutos.").default(120),
   })).optional(),
  reservationPolicy: z.string().max(500, "La política de reservas es muy larga.").optional(),
  // General settings
  workingHours: z.array(z.object({
    day: z.string(),
    isOpen: z.boolean(),
    open: z.string(),
    close: z.string(),
  })).optional(),
});


export const businessRegistrationSchema = z.object({
  planId: z.custom<PlanId>(val => Object.keys(PLANES).includes(val as string), {
    message: "Plan inválido",
  }).default('gratis'),
  
  name: z.string().min(3, "El nombre del negocio debe tener al menos 3 caracteres."),
  description: z.string().max(280, "La descripción no puede exceder los 280 caracteres.").min(1, "La descripción es obligatoria."),
  
  contact: z.object({
    phone: z.string().optional(),
    whatsapp: z.string().optional(),
    email: z.string().email("Debe ser un email válido").optional().or(z.literal('')),
    website: z.string().url("Debe ser una URL válida (ej. https://ejemplo.com)").optional().or(z.literal('')),
    instagram: z.string().url("Debe ser una URL válida").optional().or(z.literal('')),
    facebook: z.string().url("Debe ser una URL válida").optional().or(z.literal('')),
    x: z.string().url("Debe ser una URL válida").optional().or(z.literal('')),
    tiktok: z.string().url("Debe ser una URL válida").optional().or(z.literal('')),
    telegram: z.string().optional(),
  }),
  
  location: z.object({
    region: z.string().min(1, "Debes seleccionar una región."),
    municipality: z.string().min(1, "Debes seleccionar un municipio."),
    address: z.string().min(1, "La dirección es obligatoria."),
    lat: z.number().refine(val => val !== 0, { message: "Debes seleccionar una ubicación en el mapa." }),
    lng: z.number().refine(val => val !== 0, { message: "Debes seleccionar una ubicación en el mapa." }),
  }),

  categoryId: z.string().min(1, "Debes seleccionar una categoría."),
  subcategories: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
  
  images: z.object({
      logoUrl: z.string().url("La URL del logo no es válida.").optional().or(z.literal('')),
      coverUrl: z.string().url("La URL de la imagen de portada no es válida.").optional().or(z.literal('')),
      gallery: z.array(z.object({ url: z.string().url("La URL de la imagen de galería no es válida.") })).optional(),
  }),

  schedule: z.array(z.object({
    day: z.string(),
    isOpen: z.boolean(),
    open: z.string(),
    close: z.string(),
  })).optional(),
  
  services: z.array(z.string()).optional(),
  paymentMethods: z.array(z.string()).optional(),

  truequeType: z.enum(['producto', 'servicio']).optional(),
  truequeDescription: z.string().optional(),

  professionalInfo: professionalInfoSchema.optional(),
  calendarSettings: calendarSettingsSchema.optional(),
  
  termsAccepted: z.boolean().refine(val => val === true, {
    message: 'Debes aceptar los términos y condiciones para continuar.',
  }),
  ownerId: z.string().optional(),
  owners: z.array(z.string()).optional(),

}).superRefine((data, ctx) => {
    const plan = PLANES[data.planId];
    if (!plan) return;

    if (data.subcategories && data.subcategories.length > plan.limites.maxSubcategorias) {
        ctx.addIssue({
            code: z.ZodIssueCode.too_big,
            maximum: plan.limites.maxSubcategorias,
            type: "array",
            path: ['subcategories'],
            message: `Tu plan ${plan.nombre} permite hasta ${plan.limites.maxSubcategorias} subcategorías.`,
        });
    }

    if (data.tags && data.tags.length > plan.limites.maxTags) {
        ctx.addIssue({
            code: z.ZodIssueCode.too_big,
            maximum: plan.limites.maxTags,
            type: "array",
            path: ['tags'],
            message: `Tu plan ${plan.nombre} permite hasta ${plan.limites.maxTags} etiquetas.`,
        });
    }
    
    if (data.images.gallery && data.images.gallery.length > plan.limites.maxGallery) {
        ctx.addIssue({
            code: z.ZodIssueCode.too_big,
            maximum: plan.limites.maxGallery,
            type: "array",
            path: ['images', 'gallery'],
            message: `Tu plan ${plan.nombre} permite hasta ${plan.limites.maxGallery} imágenes en la galería.`,
        });
    }

    if (data.services && data.services.length > plan.limites.maxServicios) {
        ctx.addIssue({
            code: z.ZodIssueCode.too_big,
            maximum: plan.limites.maxServicios,
            type: "array",
            path: ['services'],
            message: `Tu plan ${plan.nombre} permite hasta ${plan.limites.maxServicios} servicios.`,
        });
    }

    if (data.planId === 'trueque') {
        if (!data.truequeType) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['truequeType'],
                message: 'Debes seleccionar si ofreces un producto o servicio a cambio.',
            });
        }
        if (!data.truequeDescription || data.truequeDescription.trim().length < 10) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['truequeDescription'],
                message: 'La descripción del intercambio debe tener al menos 10 caracteres.',
            });
        }
    }

    if (data.categoryId && REQUIRES_PROFESSIONAL_INFO.includes(data.categoryId)) {
      const professionalInfo = data.professionalInfo;

      if (professionalInfo?.isOrganization) {
        return; 
      }

      if (!professionalInfo) return;

      if (professionalInfo.isPasante) {
        if (!professionalInfo.institution || professionalInfo.institution.trim().length < 5) {
          ctx.addIssue({
            path: ['professionalInfo', 'institution'],
            message: 'La institución educativa es obligatoria para pasantes.',
            code: z.ZodIssueCode.custom
          });
        }
        if (!professionalInfo.pasantiaYear) {
           ctx.addIssue({
            path: ['professionalInfo', 'pasantiaYear'],
            message: 'El año de inicio de pasantía es obligatorio.',
            code: z.ZodIssueCode.custom
          });
        }
      } else {
        if (!professionalInfo.cedula) {
          ctx.addIssue({
            path: ['professionalInfo', 'cedula'],
            message: 'La cédula profesional es obligatoria para esta categoría, o marca la opción "Soy pasante" o "Es una organización".',
            code: z.ZodIssueCode.custom
          });
        }
      }
    }
});


export type BusinessFormData = z.infer<typeof businessRegistrationSchema>;
export type CalendarSettingsFormData = z.infer<typeof calendarSettingsSchema>;

    