
import { z } from 'zod';
import { PLANES, type PlanId } from '@/config/plans';

export const businessRegistrationSchema = z.object({
  planId: z.custom<PlanId>(val => Object.keys(PLANES).includes(val as string), {
    message: "Plan inválido",
  }).default('gratis'),
  businessName: z.string().optional(),
  description: z.string().max(280, "La descripción no puede exceder los 280 caracteres.").optional(),
  category: z.string().optional(),
  
  region: z.string().optional(),
  municipality: z.string().optional(),
  address: z.string().optional(),
  
  hours: z.array(z.object({
    day: z.string(),
    isOpen: z.boolean(),
    open: z.string().optional(),
    close: z.string().optional(),
  })).optional(),
  
  services: z.array(z.string()).optional(),
  paymentMethods: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
  
  termsAccepted: z.boolean().refine(val => val === true, {
    message: 'Debes aceptar los términos y condiciones para continuar.',
  }),
}).superRefine((data, ctx) => {
    // Validation for plan limits
    const plan = PLANES[data.planId];

    if (data.tags && data.tags.length > plan.limites.maxTags) {
        ctx.addIssue({
            code: z.ZodIssueCode.too_big,
            maximum: plan.limites.maxTags,
            type: "array",
            inclusive: true,
            path: ['tags'],
            message: `Tu plan ${plan.nombre} permite hasta ${plan.limites.maxTags} etiquetas.`,
        });
    }

    if (data.services && data.services.length > plan.limites.maxServicios) {
        ctx.addIssue({
            code: z.ZodIssueCode.too_big,
            maximum: plan.limites.maxServicios,
            type: "array",
            inclusive: true,
            path: ['services'],
            message: `Tu plan ${plan.nombre} permite hasta ${plan.limites.maxServicios} servicios.`,
        });
    }

    // Since we are not handling image uploads yet, gallery validation is commented out.
    // if (data.gallery && data.gallery.length > plan.limites.maxGallery) {
    //     ctx.addIssue({
    //         code: z.ZodIssueCode.too_big,
    //         maximum: plan.limites.maxGallery,
    //         type: "array",
    //         inclusive: true,
    //         path: ['gallery'],
    //         message: `Tu plan ${plan.label} permite hasta ${plan.limites.maxGallery} imágenes.`,
    //     });
    // }
});


export type BusinessFormData = z.infer<typeof businessRegistrationSchema>;
