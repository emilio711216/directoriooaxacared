
'use client';

import { z } from 'zod';

// Normaliza '' -> undefined
const emptyToUndefined = (v: unknown) =>
  typeof v === 'string' && v.trim() === '' ? undefined : v;

const optionalUrl = z.preprocess(
  emptyToUndefined,
  z.string().trim().url('Debe ser una URL válida.').optional()
);

const optionalEmail = z.preprocess(
  emptyToUndefined,
  z.string().trim().email('Debe ser un correo electrónico válido.').optional()
);

// Si se llena contactInfo, que tenga contenido mínimo
const optionalContact = z.preprocess(
  emptyToUndefined,
  z.string().trim().min(3, 'Agrega instrucciones de contacto más claras.').optional()
);

export const jobBenefitsOptions = [
  { id: 'prestaciones-de-ley', label: 'Prestaciones de ley' },
  { id: 'seguro-gastos-medicos', label: 'Seguro de gastos médicos' },
  { id: 'vales-de-despensa', label: 'Vales de despensa' },
  { id: 'fondo-de-ahorro', label: 'Fondo de ahorro' },
  { id: 'bonos-productividad', label: 'Bonos de productividad' },
  { id: 'horario-flexible', label: 'Horario flexible' },
  { id: 'trabajo-remoto', label: 'Permite trabajo remoto/híbrido' },
  { id: 'capacitacion', label: 'Capacitación continua' },
  { id: 'comedor', label: 'Servicio de comedor' },
  { id: 'transporte', label: 'Servicio de transporte' },
] as const;

export const jobSchema = z
  .object({
    // --- Esenciales ---
    title: z.string().min(5, 'El título debe tener al menos 5 caracteres.').max(100, 'El título no puede exceder los 100 caracteres.'),
    description: z.string().min(20, 'La descripción debe tener al menos 20 caracteres.'),
    category: z.string().min(3, 'La categoría o área del puesto es obligatoria.'),
    expiresAt: z.date().optional().describe('Fecha límite para aplicar'),

    // --- Puesto y modalidad ---
    jobType: z.enum(['tiempo-completo', 'medio-tiempo', 'temporal', 'por-proyecto'], {
      required_error: 'Debes seleccionar un tipo de puesto.',
    }),
    modality: z.enum(['presencial', 'remoto', 'hibrido'], {
      required_error: 'Debes seleccionar la modalidad de trabajo.',
    }),
    seniority: z.enum(['junior', 'semi-senior', 'senior'], {
      required_error: 'Debes seleccionar el nivel de seniority.',
    }),
    shift: z.enum(['matutino', 'vespertino', 'nocturno', 'mixto'], {
      required_error: 'Debes seleccionar un turno.',
    }),
    positions: z.coerce.number().min(1, 'Debe haber al menos una vacante disponible.').default(1),

    // --- Ubicación ---
    location: z.string().min(3, 'La ciudad o municipio es obligatorio.'),
    address: z.string().optional().describe('Dirección específica (opcional)'),

    // --- Compensación ---
    salary: z.string().min(3, 'El salario o rango salarial es obligatorio.'),
    paymentType: z.enum(['mensual', 'quincenal', 'semanal', 'por-hora'], {
      required_error: 'Debes especificar el tipo de pago.',
    }),
    benefits: z.array(z.string()).optional().describe('Beneficios seleccionados'),

    // --- Requisitos ---
    minExperience: z.string().optional(),
    education: z.string().min(3, 'La escolaridad mínima es obligatoria.'),
    skills: z.array(z.object({ value: z.string().trim().min(1, "La habilidad no puede estar vacía.") })).min(1, 'Debes añadir al menos una habilidad o competencia.'),
    responsibilities: z.array(z.object({ value: z.string().trim().min(1, "La responsabilidad no puede estar vacía.") })).min(1, 'Debes añadir al menos una responsabilidad.'),

    // --- Postulación (normalizados) ---
    applyUrl: optionalUrl,
    applyEmail: optionalEmail,
    contactInfo: optionalContact,

    // --- Metadatos ---
    status: z.enum(['draft', 'active', 'closed']).default('active'),
    tags: z.array(z.string()).optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.applyUrl && !data.applyEmail && !data.contactInfo) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Debes proporcionar al menos un método de postulación (URL, Email o Instrucciones de Contacto).',
        path: ['contactInfo'], // se mostrará debajo de "Otras Instrucciones"
      });
    }
  });

export type JobFormData = z.infer<typeof jobSchema>;
