'use client';

import { z } from 'zod';

export const couponSchema = z.object({
  title: z.string().min(5, 'El título debe tener al menos 5 caracteres.').max(100, 'El título es demasiado largo.'),
  code: z.string().min(3, 'El código debe tener al menos 3 caracteres.').max(20, 'El código no puede tener más de 20 caracteres.').optional(),
  description: z.string().min(10, 'La descripción es demasiado corta.').max(500, 'La descripción es demasiado larga.'),
  discountType: z.enum(['percentage', 'fixed', 'other'], { required_error: 'Debes seleccionar un tipo de descuento.' }),
  discountValue: z.string().min(1, 'Debes especificar el valor del descuento.'),
  expiresAt: z.date().optional(),
  terms: z.string().max(1000, 'Los términos son demasiado largos.').optional(),
});

export type CouponFormData = z.infer<typeof couponSchema>;
