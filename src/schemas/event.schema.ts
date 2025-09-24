
'use client';

import { z } from 'zod';

export const eventCategoryOptions = [
    { value: 'taller', label: 'Taller / Curso' },
    { value: 'concierto', label: 'Concierto / Música en Vivo' },
    { value: 'inauguracion', label: 'Inauguración / Aniversario' },
    { value: 'oferta', label: 'Oferta Especial / Promoción' },
    { value: 'gastronomico', label: 'Evento Gastronómico' },
    { value: 'cultural', label: 'Evento Cultural / Exhibición' },
    { value: 'deportivo', label: 'Evento Deportivo' },
    { value: 'comunitario', label: 'Evento Comunitario / Causa Social' },
    { value: 'otro', label: 'Otro' },
];


export const eventSchema = z.object({
  title: z.string().min(5, 'El título debe tener al menos 5 caracteres.').max(150, 'El título es demasiado largo.'),
  description: z.string().min(10, 'La descripción es demasiado corta.').max(2000, 'La descripción es demasiado larga.'),
  category: z.string().min(1, "Debes seleccionar una categoría para el evento."),
  imageUrl: z.string().url("Debe ser una URL de imagen válida.").optional().or(z.literal('')),
  tags: z.array(z.string()).optional(),
  
  startDate: z.date({ required_error: 'La fecha y hora de inicio es obligatoria.' }),
  endDate: z.date().optional(),
  
  isOnline: z.boolean().default(false),
  
  // Campos presenciales
  location: z.string().optional(),
  venue: z.string().optional(),
  capacity: z.coerce.number().optional(),
  cost: z.string().optional(),
  
  // Campos virtuales
  url: z.string().url('Debe ser una URL válida.').optional().or(z.literal('')),
  platform: z.string().optional(),
  accessRequirements: z.string().optional(),

  // Campos de contacto
  contactName: z.string().optional(),
  contactDetails: z.string().optional(),
  status: z.enum(['active', 'draft', 'cancelled']).default('active'),

}).refine(data => {
    if (!data.isOnline) {
        return !!data.location && data.location.length >= 5;
    }
    return true;
}, {
    message: 'La ubicación es obligatoria para eventos presenciales y debe tener al menos 5 caracteres.',
    path: ['location'],
}).refine(data => {
    if (data.isOnline) {
        return !!data.url && data.url.length > 0;
    }
    return true;
}, {
    message: 'El enlace de acceso es obligatorio para eventos virtuales.',
    path: ['url'],
});


export type EventFormData = z.infer<typeof eventSchema>;
