
import { z } from 'zod';

export const couponSchema = z.object({
  title: z.string().min(3, { message: "El título debe tener al menos 3 caracteres." }).max(50, "El título no puede exceder los 50 caracteres."),
  description: z.string().min(10, { message: "La descripción debe tener al menos 10 caracteres." }).max(300, "La descripción no puede exceder los 300 caracteres."),
  
  discountType: z.enum(['percentage', 'fixed'], {
    required_error: "Debes seleccionar un tipo de descuento."
  }),
  discountValue: z.coerce.number().positive({ message: "El valor del descuento debe ser un número positivo." }),

  code: z.string().max(20, "El código no puede tener más de 20 caracteres.").optional().or(z.literal('')),
  validUntil: z.date({
    required_error: "La fecha de vencimiento es obligatoria.",
  }),
  isLimited: z.boolean().default(false),
  quantity: z.coerce.number().min(0, "La cantidad no puede ser negativa.").default(0),
}).superRefine((data, ctx) => {
    if (data.isLimited && data.quantity <= 0) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "La cantidad debe ser mayor a 0 si el cupón es limitado.",
            path: ["quantity"],
        });
    }

    if (data.discountType === 'percentage' && data.discountValue > 100) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "El porcentaje no puede ser mayor a 100.",
            path: ["discountValue"],
        });
    }
});


export type CouponFormData = z.infer<typeof couponSchema>;
