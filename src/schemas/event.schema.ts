
import { z } from 'zod';

const hourRegex = /^([0-1]?[0-9]|2[0-3]):00$/;

export const eventSchema = z.object({
  eventName: z.string().min(3, { message: "El nombre del evento debe tener al menos 3 caracteres." }),
  description: z.string().min(10, { message: "La descripción debe tener al menos 10 caracteres." }).max(500, { message: "La descripción no puede exceder los 500 caracteres." }),
  
  modality: z.enum(['presencial', 'virtual'], {
    required_error: "Debes seleccionar una modalidad para el evento."
  }),
  location: z.string().optional(),
  eventUrl: z.string().url("Debe ser una URL válida.").optional().or(z.literal('')),
  
  startDate: z.date({
    required_error: "La fecha de inicio es obligatoria.",
  }),
  startTime: z.string({ required_error: "La hora de inicio es obligatoria." }).regex(hourRegex, "La hora debe ser una hora cerrada (ej. 09:00, 14:00)."),
  endDate: z.date({
    required_error: "La fecha de finalización es obligatoria.",
  }),
  endTime: z.string({ required_error: "La hora de fin es obligatoria." }).regex(hourRegex, "La hora debe ser una hora cerrada (ej. 17:00, 23:00)."),

  imageUrl: z.string().url({ message: "Por favor, introduce una URL de imagen válida." }).optional().or(z.literal('')),
  cost: z.coerce.number().min(0, { message: "El costo no puede ser negativo." }).default(0),
  isFree: z.boolean().default(false),
  contactPhone: z.string().optional().or(z.literal('')),
  contactEmail: z.string().email("Debe ser un email válido.").optional().or(z.literal('')),
  requiresReservation: z.boolean().default(false),
  reservationInfo: z.string().optional().or(z.literal('')),
  capacityType: z.enum(['limitado', 'ilimitado'], {
    required_error: "Debes seleccionar un tipo de cupo."
  }),
}).superRefine((data, ctx) => {
    // Validación de fecha/hora
    if (data.startDate && data.endDate && data.startTime && data.endTime) {
        const startDateTime = new Date(data.startDate);
        const [startHours] = data.startTime.split(':').map(Number);
        startDateTime.setHours(startHours, 0, 0, 0);

        const endDateTime = new Date(data.endDate);
        const [endHours] = data.endTime.split(':').map(Number);
        endDateTime.setHours(endHours, 0, 0, 0);

        if (endDateTime < startDateTime) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "La fecha y hora de finalización no pueden ser anteriores a la de inicio.",
                path: ["endDate"],
            });
        }
    }
    
    // Validación de información de reserva
    if (data.requiresReservation && (!data.reservationInfo || data.reservationInfo.trim().length < 5)) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["reservationInfo"],
            message: "Debes proporcionar información de reserva si esta es requerida.",
        });
    }

    // Validación de modalidad
    if (data.modality === 'presencial' && (!data.location || data.location.trim().length === 0)) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["location"],
            message: "La ubicación es obligatoria para eventos presenciales.",
        });
    }

    if (data.modality === 'virtual' && (!data.eventUrl || !z.string().url().safeParse(data.eventUrl).success)) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["eventUrl"],
            message: "Se requiere un enlace válido para eventos virtuales.",
        });
    }
});


export type EventFormData = z.infer<typeof eventSchema>;

    