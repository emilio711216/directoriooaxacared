import { z } from 'zod';

export const jobBenefitsOptions = [
  { id: 'prestaciones-de-ley', label: 'Prestaciones de ley' },
  { id: 'seguro-gastos-medicos', label: 'Seguro de gastos médicos' },
  { id: 'vales-de-despensa', label: 'Vales de despensa' },
  { id: 'fondo-de-ahorro', label: 'Fondo de ahorro' },
  { id: 'bonos-productividad', label: 'Bonos de productividad' },
  { id: 'horario-flexible', label: 'Horario flexible' },
  { id: 'trabajo-remoto', label: 'Trabajo remoto/híbrido' },
  { id: 'capacitacion', label: 'Capacitación continua' },
] as const;

export const jobSchema = z.object({
  title: z.string().min(5, 'El título debe tener al menos 5 caracteres.').max(100, 'El título no puede exceder los 100 caracteres.'),
  description: z.string().min(20, 'La descripción debe tener al menos 20 caracteres.'),
  jobType: z.enum(['full-time', 'part-time', 'contract', 'temporary', 'internship'], {
    required_error: 'Debes seleccionar un tipo de jornada.',
  }),
  salary: z.string().optional().describe('Ej. $10,000 MXN mensuales, a tratar, por proyecto'),
  requirements: z.string().min(10, 'Los requisitos deben tener al menos 10 caracteres.'),
  benefits: z.array(z.string()).optional().describe('Beneficios seleccionados'),
  location: z.string().min(3, 'La ubicación es obligatoria.'),
  contactInfo: z.string().min(10, 'La información de contacto es obligatoria.'),
  status: z.enum(['active', 'paused', 'closed']).default('active'),
  
  // Campos de sistema (no en el formulario directamente)
  businessId: z.string().optional(),
  createdBy: z.string().optional(),
  createdAt: z.any().optional(),
});

export type JobFormData = z.infer<typeof jobSchema>;
