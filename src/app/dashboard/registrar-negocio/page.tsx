
'use client';

import { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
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
import { businessRegistrationSchema, type BusinessFormData } from '@/schemas/businessRegistration.schema';
import Step1 from './_components/step-1';
import Step2 from './_components/step-2';
import Step3 from './_components/step-3';
import Step4 from './_components/step-4';
import Step5 from './_components/step-5';
import Step6 from './_components/step-6';

const steps = [
  { id: 'Paso 1', name: 'Selecciona tu Plan', fields: ['planId'] },
  { id: 'Paso 2', name: 'Información Básica', fields: ['businessName', 'description'] },
  { id: 'Paso 3', name: 'Categorización', fields: ['category', 'tags'] },
  { id: 'Paso 4', name: 'Ubicación', fields: ['region', 'municipality', 'address'] },
  { id: 'Paso 5', name: 'Horarios', fields: ['hours'] },
  { id: 'Paso 6', name: 'Imágenes', fields: ['logo', 'coverPhoto', 'gallery'] },
  { id: 'Paso 7', name: 'Servicios y Extras', fields: ['services', 'paymentMethods'] },
  { id: 'Paso 8', name: 'Revisión y Envío', fields: [] },
  { id: 'Paso 9', name: 'Confirmación', fields: ['termsAccepted'] },
];

export default function RegisterBusinessPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const { toast } = useToast();
  
  const methods = useForm<BusinessFormData>({
    resolver: zodResolver(businessRegistrationSchema),
    mode: 'onTouched',
    defaultValues: {
      planId: 'free',
      businessName: '',
      description: '',
      category: '',
      subcategories: [],
      tags: [],
      region: '',
      municipality: '',
      address: '',
      phone: '',
      email: '',
      website: '',
      hours: [
        { day: 'Lunes', isOpen: true, open: '09:00', close: '18:00' },
        { day: 'Martes', isOpen: true, open: '09:00', close: '18:00' },
        { day: 'Miércoles', isOpen: true, open: '09:00', close: '18:00' },
        { day: 'Jueves', isOpen: true, open: '09:00', close: '18:00' },
        { day: 'Viernes', isOpen: true, open: '09:00', close: '18:00' },
        { day: 'Sábado', isOpen: false, open: '', close: '' },
        { day: 'Domingo', isOpen: false, open: '', close: '' },
      ],
      logo: null,
      coverPhoto: null,
      gallery: [],
      services: [],
      paymentMethods: [],
      termsAccepted: false,
    },
  });

  const { handleSubmit, trigger } = methods;

  const nextStep = async () => {
    const fields = steps[currentStep].fields;
    const output = await trigger(fields as (keyof BusinessFormData)[], { shouldFocus: true });

    if (!output) return;

    if (currentStep < steps.length - 1) {
      if (currentStep === 7) { // Before going to Confirmation
         // Here we could add logic to show a pre-submit check
      }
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
    // Final step logic or redirect
    if (currentStep === steps.length - 2) { // Is on review step
      setCurrentStep(step => step + 1);
    }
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
            {currentStep === 1 && <Step2 />}
            {currentStep === 2 && <Step3 />}
            {currentStep === 3 && <Step4 />}
            {currentStep === 4 && <Step5 />}
            {currentStep === 5 && <Step6 />}
            {currentStep === 6 && <div>Paso 7: Servicios y Extras</div>}
            {currentStep === 7 && <div>Paso 8: Revisión y Envío</div>}
            {currentStep === 8 && <div>Paso 9: Confirmación</div>}
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button type="button" variant="outline" onClick={prevStep} disabled={currentStep === 0}>
              Anterior
            </Button>
            {currentStep < steps.length - 2 ? (
              <Button type="button" onClick={nextStep}>
                Siguiente
              </Button>
            ) : currentStep === steps.length - 2 ? (
               <Button type="submit">
                Finalizar y Confirmar
              </Button>
            ) : null}
          </CardFooter>
        </form>
      </FormProvider>
    </Card>
  );
}
