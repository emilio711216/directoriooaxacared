
import { z } from 'zod';

export const eventSchema = z.object({
  eventName: z.string().min(3, { message: "El nombre del evento debe tener al menos 3 caracteres." }),
  description: z.string().min(10, { message: "La descripción debe tener al menos 10 caracteres." }).max(500, { message: "La descripción no puede exceder los 500 caracteres." }),
  location: z.string().min(1, "La ubicación es obligatoria."),
  startDate: z.date({
    required_error: "La fecha de inicio es obligatoria.",
  }),
  startTime: z.string({ required_error: "La hora de inicio es obligatoria." }).regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Formato de hora inválido."),
  endDate: z.date({
    required_error: "La fecha de finalización es obligatoria.",
  }),
  endTime: z.string({ required_error: "La hora de fin es obligatoria." }).regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Formato de hora inválido."),
  imageUrl: z.string().url({ message: "Por favor, introduce una URL de imagen válida." }).optional().or(z.literal('')),
  cost: z.coerce.number().min(0, { message: "El costo no puede ser negativo." }).default(0),
  isFree: z.boolean().default(false),
  contactPhone: z.string().optional().or(z.literal('')),
  contactEmail: z.string().email("Debe ser un email válido.").optional().or(z.literal('')),
  requiresReservation: z.boolean().default(false),
  reservationInfo: z.string().optional().or(z.literal('')),
  isUnlimitedCapacity: z.boolean().default(false),
  capacity: z.coerce.number().positive("La capacidad debe ser un número positivo.").optional(),
}).refine((data) => {
    if (!data.startDate || !data.endDate) return true;
    const startDateTime = new Date(data.startDate);
    const [startHours, startMinutes] = data.startTime.split(':').map(Number);
    startDateTime.setHours(startHours, startMinutes);

    const endDateTime = new Date(data.endDate);
    const [endHours, endMinutes] = data.endTime.split(':').map(Number);
    endDateTime.setHours(endHours, endMinutes);

    return endDateTime >= startDateTime;
}, {
  message: "La fecha y hora de finalización no pueden ser anteriores a la de inicio.",
  path: ["endDate"],
}).superRefine((data, ctx) => {
    if (data.requiresReservation && (!data.reservationInfo || data.reservationInfo.trim().length < 5)) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["reservationInfo"],
            message: "Debes proporcionar información de reserva si esta es requerida.",
        });
    }
     if (!data.isUnlimitedCapacity && (data.capacity === undefined || data.capacity <= 0)) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["capacity"],
            message: "Debes especificar una capacidad mayor a 0 si el cupo no es ilimitado.",
        });
    }
});


export type EventFormData = z.infer<typeof eventSchema>;

    