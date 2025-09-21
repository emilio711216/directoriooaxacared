
import { z } from 'zod';
import { PLANES, type PlanId } from '@/config/plans';

const phoneRegex = new RegExp(
  /^([+]?[\s0-9]+)?(\d{3}|[(]?[0-9]+[)])?([-]?[\s]?[0-9])+$/
);

export const businessRegistrationSchema = z.object({
  planId: z.enum(['free', 'basic', 'premium']).default('free'),
  businessName: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.').max(80, 'El nombre no puede exceder los 80 caracteres.').trim(),
  description: z.string().min(20, 'La descripción debe tener al menos 20 caracteres.').max(280, 'La descripción no puede exceder los 280 caracteres.'),
  category: z.string().nonempty('Debes seleccionar una categoría.'),
  subcategories: z.array(z.string()).optional(),
  
  region: z.string().nonempty('Debes seleccionar una región.'),
  municipality: z.string().nonempty('Debes seleccionar un municipio.'),
  address: z.string().min(10, 'La dirección debe tener al menos 10 caracteres.'),
  
  phone: z.string().regex(phoneRegex, 'Número de teléfono inválido.').optional().or(z.literal('')),
  email: z.string().email('Email inválido.').optional().or(z.literal('')),
  website: z.string().url('URL inválida.').optional().or(z.literal('')),

  logo: z.any().optional(),
  coverPhoto: z.any().optional(),
  gallery: z.array(z.any()).optional(),

  services: z.array(z.object({ value: z.string() })).optional(),
  
  hours: z.array(z.object({
    day: z.string(),
    isOpen: z.boolean(),
    open: z.string().optional(),
    close: z.string().optional(),
  })).optional(),
  
  paymentMethods: z.array(z.string()).optional(),

  tags: z.array(z.object({ value: z.string() })).optional(),
  
  termsAccepted: z.boolean().refine(val => val === true, {
    message: "Debes aceptar los términos y condiciones.",
  }),
}).superRefine((data, ctx) => {
    const plan = PLANES[data.planId as PlanId];

    if (data.gallery && data.gallery.length > plan.maxGallery) {
        ctx.addIssue({
            code: z.ZodIssueCode.too_big,
            maximum: plan.maxGallery,
            type: "array",
            inclusive: true,
            path: ['gallery'],
            message: `Tu plan ${plan.label} permite hasta ${plan.maxGallery} imágenes.`,
        });
    }

    if (data.tags && data.tags.length > plan.maxTags) {
        ctx.addIssue({
            code: z.ZodIssueCode.too_big,
            maximum: plan.maxTags,
            type: "array",
            inclusive: true,
            path: ['tags'],
            message: `Tu plan ${plan.label} permite hasta ${plan.maxTags} etiquetas.`,
        });
    }

    if (data.services && data.services.length > plan.maxServices) {
        ctx.addIssue({
            code: z.ZodIssueCode.too_big,
            maximum: plan.maxServices,
            type: "array",
            inclusive: true,
            path: ['services'],
            message: `Tu plan ${plan.label} permite hasta ${plan.maxServices} servicios.`,
        });
    }
});


export type BusinessFormData = z.infer<typeof businessRegistrationSchema>;
