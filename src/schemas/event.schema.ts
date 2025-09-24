'use client';

import { z } from 'zod';

export const eventSchema = z.object({
  title: z.string().min(5, 'El título debe tener al menos 5 caracteres.').max(150, 'El título es demasiado largo.'),
  description: z.string().min(10, 'La descripción es demasiado corta.').max(1000, 'La descripción es demasiado larga.'),
  location: z.string().min(5, 'La ubicación es demasiado corta.').max(200, 'La ubicación es demasiado larga.'),
  startDate: z.date({ required_error: 'La fecha de inicio es obligatoria.' }),
  endDate: z.date().optional(),
  isOnline: z.boolean().default(false),
  url: z.string().url('Debe ser una URL válida.').optional(),
});

export type EventFormData = z.infer<typeof eventSchema>;
