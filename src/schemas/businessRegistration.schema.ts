
import { z } from 'zod';
import { PLANES, PLAN_LIMITS_LEGACY, type PlanId } from '@/config/plans';

export const businessRegistrationSchema = z.object({
  planId: z.custom<PlanId>(val => Object.keys(PLANES).includes(val as string), {
    message: "Plan inválido",
  }).default('gratis'),
  businessName: z.string().min(1, "El nombre del negocio es obligatorio."),
  description: z.string().max(280, "La descripción no puede exceder los 280 caracteres.").min(1, "La descripción es obligatoria."),
  
  categoryId: z.string().min(1, "Debes seleccionar una categoría."),
  subcategories: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
  
  region: z.string().min(1, "Debes seleccionar una región."),
  municipality: z.string().min(1, "Debes seleccionar un municipio."),
  address: z.string().min(1, "La dirección es obligatoria."),
  
  hours: z.array(z.object({
    day: z.string(),
    isOpen: z.boolean(),
    open: z.string(),
    close: z.string(),
  })).optional(),
  
  services: z.array(z.string()).optional(),
  paymentMethods: z.array(z.string()).optional(),

  // Campos para el plan Trueque
  truequeType: z.enum(['producto', 'servicio']).optional(),
  truequeDescription: z.string().optional(),
  
  termsAccepted: z.boolean().refine(val => val === true, {
    message: 'Debes aceptar los términos y condiciones para continuar.',
  }),
}).superRefine((data, ctx) => {
    // Validation for plan limits (using legacy limits for compatibility)
    const planLimits = PLAN_LIMITS_LEGACY[data.planId];
    const planName = PLANES[data.planId].nombre;
    if (!planLimits) return;

    if (data.subcategories && data.subcategories.length > planLimits.maxSubcategorias) {
        ctx.addIssue({
            code: z.ZodIssueCode.too_big,
            maximum: planLimits.maxSubcategorias,
            type: "array",
            inclusive: true,
            path: ['subcategories'],
            message: `Tu plan ${planName} permite hasta ${planLimits.maxSubcategorias} subcategorías.`,
        });
    }

    if (data.tags && data.tags.length > planLimits.maxTags) {
        ctx.addIssue({
            code: z.ZodIssueCode.too_big,
            maximum: planLimits.maxTags,
            type: "array",
            inclusive: true,
            path: ['tags'],
            message: `Tu plan ${planName} permite hasta ${planLimits.maxTags} etiquetas.`,
        });
    }

    if (data.services && data.services.length > planLimits.maxServicios) {
        ctx.addIssue({
            code: z.ZodIssueCode.too_big,
            maximum: planLimits.maxServicios,
            type: "array",
            inclusive: true,
            path: ['services'],
            message: `Tu plan ${planName} permite hasta ${planLimits.maxServicios} servicios.`,
        });
    }

    // Validación específica para el plan Trueque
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
});


export type BusinessFormData = z.infer<typeof businessRegistrationSchema>;
