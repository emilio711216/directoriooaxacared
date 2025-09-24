
'use client';

import { z } from 'zod';

export const bookingSchema = z.object({
  businessId: z.string(),
  businessOwnerId: z.string(),
  
  clientId: z.string(),
  clientName: z.string(),
  clientEmail: z.string().email(),
  clientPhone: z.string().min(10, "El número de teléfono es requerido."),
  referralSource: z.string().optional(),
  
  bookingDate: z.date(),
  slotTime: z.string().regex(/^\d{2}:\d{2}$/), // "HH:mm"
  durationInMinutes: z.number().optional(), // Duración de la cita/reserva
  appointmentType: z.string().optional(), // Nombre del tipo de cita/reserva
  
  status: z.enum(['pending', 'confirmed', 'cancelled', 'completed']).default('pending'),
  notes: z.string().optional(),
  
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export type Booking = z.infer<typeof bookingSchema>;
