
import { z } from 'zod';

export const eventSchema = z.object({
  eventName: z.string().min(3, { message: "El nombre del evento debe tener al menos 3 caracteres." }),
  description: z.string().min(10, { message: "La descripción debe tener al menos 10 caracteres." }).max(500, { message: "La descripción no puede exceder los 500 caracteres." }),
  location: z.string().min(1, "La ubicación es obligatoria."),
  startDate: z.date({
    required_error: "La fecha de inicio es obligatoria.",
  }),
  endDate: z.date({
    required_error: "La fecha de finalización es obligatoria.",
  }),
  imageUrl: z.string().url({ message: "Por favor, introduce una URL de imagen válida." }).optional().or(z.literal('')),
  cost: z.coerce.number().min(0, { message: "El costo no puede ser negativo." }).default(0),
  isFree: z.boolean().default(false),
  contactPhone: z.string().optional(),
  contactEmail: z.string().email("Debe ser un email válido.").optional().or(z.literal('')),
  requiresReservation: z.boolean().default(false),
  reservationInfo: z.string().optional(),
}).refine((data) => data.endDate >= data.startDate, {
  message: "La fecha de finalización no puede ser anterior a la fecha de inicio.",
  path: ["endDate"],
}).superRefine((data, ctx) => {
    if (data.requiresReservation && (!data.reservationInfo || data.reservationInfo.trim().length < 5)) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["reservationInfo"],
            message: "Debes proporcionar información de reserva si esta es requerida.",
        });
    }
});


export type EventFormData = z.infer<typeof eventSchema>;
