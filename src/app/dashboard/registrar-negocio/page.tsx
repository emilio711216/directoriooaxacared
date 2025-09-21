'use client';

import { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
  CardDescription,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import Step1 from './_components/step-1';

const businessSchema = z.object({
  // Step 1
  businessName: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  description: z.string().min(20, 'La descripción debe tener al menos 20 caracteres.'),
  category: z.string().nonempty('Debes seleccionar una categoría.'),
  // Step 2
  region: z.string().nonempty('Debes seleccionar una región.'),
  municipality: z.string().nonempty('Debes seleccionar un municipio.'),
  address: z.string().min(10, 'La dirección debe tener al menos 10 caracteres.'),
  // Step 3
  phone: z.string().optional(),
  email: z.string().email('Email inválido.').optional(),
  website: z.string().url('URL inválida.').optional(),
  // Step 4
  logo: z.any().optional(),
  coverPhoto: z.any().optional(),
  gallery: z.array(z.any()).optional(),
  // Step 5
  services: z.array(z.object({ value: z.string() })).optional(),
  // Step 6
  monday: z.string().optional(),
  tuesday: z.string().optional(),
  wednesday: z.string().optional(),
  thursday: z.string().optional(),
  friday: z.string().optional(),
  saturday: z.string().optional(),
  sunday: z.string().optional(),
  // Step 7
  paymentMethods: z.array(z.string()).optional(),
  // Step 8
  tags: z.array(z.object({ value: z.string() })).optional(),
  // Step 9
  plan: z.enum(['gratis', 'premium']).default('gratis'),
});

export type BusinessFormData = z.infer<typeof businessSchema>;

const steps = [
  { id: 'Paso 1', name: 'Información Básica', fields: ['businessName', 'description', 'category'] },
  { id: 'Paso 2', name: 'Ubicación', fields: ['region', 'municipality', 'address'] },
  { id: 'Paso 3', name: 'Contacto', fields: ['phone', 'email', 'website'] },
  { id: 'Paso 4', name: 'Imágenes', fields: ['logo', 'coverPhoto', 'gallery'] },
  { id: 'Paso 5', name: 'Servicios/Productos', fields: ['services'] },
  { id: 'Paso 6', name: 'Horarios', fields: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] },
  { id: 'Paso 7', name: 'Métodos de Pago', fields: ['paymentMethods'] },
  { id: 'Paso 8', name: 'Etiquetas', fields: ['tags'] },
  { id: 'Paso 9', name: 'Confirmación', fields: ['plan'] },
];

export default function RegisterBusinessPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const { toast } = useToast();
  
  const methods = useForm<BusinessFormData>({
    resolver: zodResolver(businessSchema),
    defaultValues: {
      businessName: '',
      description: '',
      category: '',
      region: '',
      municipality: '',
      address: '',
      phone: '',
      email: '',
      website: '',
      logo: null,
      coverPhoto: null,
      gallery: [],
      services: [],
      paymentMethods: [],
      tags: [],
      plan: 'gratis',
    },
  });

  const { handleSubmit, trigger } = methods;

  const nextStep = async () => {
    const fields = steps[currentStep].fields;
    const output = await trigger(fields as any, { shouldFocus: true });

    if (!output) return;

    if (currentStep < steps.length - 1) {
      setCurrentStep(step => step + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(step => step - 1);
    }
  };
  
  const onSubmit = (data: BusinessFormData) => {
    console.log(data);
    toast({
        title: '¡Negocio Registrado!',
        description: 'Tu negocio ha sido registrado exitosamente (simulación).',
    });
  };

  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle>Registra tu Negocio</CardTitle>
        <CardDescription>
          {steps[currentStep].id}: {steps[currentStep].name}
        </CardDescription>
        <Progress value={progress} className="mt-4" />
      </CardHeader>
      <FormProvider {...methods}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent>
            {currentStep === 0 && <Step1 />}
            {/* Aquí se renderizarán los otros pasos */}
            {currentStep === 1 && <div>Paso 2: Ubicación</div>}
            {currentStep === 2 && <div>Paso 3: Contacto</div>}
            {currentStep === 3 && <div>Paso 4: Imágenes</div>}
            {currentStep === 4 && <div>Paso 5: Servicios/Productos</div>}
            {currentStep === 5 && <div>Paso 6: Horarios</div>}
            {currentStep === 6 && <div>Paso 7: Métodos de Pago</div>}
            {currentStep === 7 && <div>Paso 8: Etiquetas</div>}
            {currentStep === 8 && <div>Paso 9: Confirmación</div>}
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button type="button" variant="outline" onClick={prevStep} disabled={currentStep === 0}>
              Anterior
            </Button>
            {currentStep < steps.length - 1 ? (
              <Button type="button" onClick={nextStep}>
                Siguiente
              </Button>
            ) : (
              <Button type="submit">
                Finalizar Registro
              </Button>
            )}
          </CardFooter>
        </form>
      </FormProvider>
    </Card>
  );
}
