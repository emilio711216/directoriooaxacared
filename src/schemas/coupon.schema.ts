
'use client';

import { z } from 'zod';

export const couponSchema = z.object({
  // --- Esenciales ---
  title: z.string().min(5, 'El título debe tener al menos 5 caracteres.').max(100, 'El título no puede exceder los 100 caracteres.'),
  description: z.string().min(10, 'La descripción debe tener al menos 10 caracteres.').max(500, 'La descripción es demasiado larga.'),
  code: z.string().max(20, 'El código no puede tener más de 20 caracteres.').optional().or(z.literal('')),
  status: z.enum(['active', 'draft', 'expired']).default('active'),
  expiresAt: z.date().optional(),
  imageUrl: z.string().url('Debe ser una URL de imagen válida.').optional().or(z.literal('')),

  // --- Descuento ---
  discountType: z.enum(['percentage', 'fixed', 'other', 'free-shipping'], { 
    required_error: 'Debes seleccionar un tipo de descuento.' 
  }),
  discountValue: z.string().optional(),
  conditions: z.string().max(500, 'Las condiciones son demasiado largas.').optional().describe('Ej. Mínimo de compra, productos aplicables...'),
  usageLimit: z.coerce.number().min(0, 'El límite de usos no puede ser negativo.').optional(),

  // --- Ubicación / Alcance ---
  isOnline: z.boolean().default(false),
  redeemUrl: z.string().optional(),
  location: z.string().optional(),
  
  // --- Extras ---
  tags: z.array(z.string()).optional(),
  restrictions: z.string().max(500, 'Las restricciones son demasiado largas.').optional().describe('Ej. No acumulable con otras promociones'),
}).superRefine((data, ctx) => {
    // 1. Validar discountValue para tipos numéricos
    if ((data.discountType === 'percentage' || data.discountType === 'fixed') && (!data.discountValue || data.discountValue.trim() === '')) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['discountValue'],
            message: 'El valor del descuento es obligatorio para este tipo de promoción.',
        });
    }

    // 2. Validar condicionalmente redeemUrl o location
    if (data.isOnline) {
        if (!data.redeemUrl || !z.string().url().safeParse(data.redeemUrl).success) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['redeemUrl'],
              message: 'Se requiere una URL válida para cupones en línea.',
            });
        }
    } else { // Si no es online (es físico)
        if (!data.location || data.location.trim().length < 3) {
             ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['location'],
              message: 'La ubicación es requerida para cupones físicos.',
            });
        }
    }
});

export type CouponFormData = z.infer<typeof couponSchema>;
