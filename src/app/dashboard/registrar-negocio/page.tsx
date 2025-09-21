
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
import Step7 from './_components/step-7';
import Step8 from './_components/step-8';
import Step9 from './_components/step-9';


const steps = [
  { id: 'Paso 1', name: 'Selecciona tu Plan', component: Step1, fields: ['planId'] },
  { id: 'Paso 2', name: 'Información Básica', component: Step2, fields: ['businessName', 'description'] },
  { id: 'Paso 3', name: 'Categorización', component: Step3, fields: ['category', 'tags'] },
  { id: 'Paso 4', name: 'Ubicación', component: Step4, fields: ['region', 'municipality', 'address'] },
  { id: 'Paso 5', name: 'Horarios', component: Step5, fields: ['hours'] },
  { id: 'Paso 6', name: 'Imágenes', component: Step6, fields: [] },
  { id: 'Paso 7', name: 'Servicios y Extras', component: Step7, fields: ['services', 'paymentMethods'] },
  { id: 'Paso 8', name: 'Revisión y Envío', component: Step8, fields: [] },
  { id: 'Paso 9', name: 'Confirmación', component: Step9, fields: [] },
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
      setCurrentStep(step => step + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(step => step - 1);
    }
  };
  
  const onSubmit = (data: BusinessFormData) => {
    // This is a simulation. In a real app, you would send the data to your server.
    console.log('Form data submitted:', data);
    toast({
        title: '¡Negocio Registrado!',
        description: 'Tu negocio ha sido registrado exitosamente (simulación).',
    });
    // Move to the final confirmation step
    setCurrentStep(steps.length - 1);
  };
  
  const handleGoToStep = (step: number) => {
    if (step >= 0 && step < steps.length -1) {
      setCurrentStep(step);
    }
  };

  const progress = ((currentStep + 1) / (steps.length-1)) * 100;
  
  const CurrentStepComponent = steps[currentStep].component;

  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle>Registra tu Negocio</CardTitle>
        {currentStep < steps.length - 2 && (
            <>
                <CardDescription>
                {steps[currentStep].id}: {steps[currentStep].name}
                </CardDescription>
                <Progress value={progress} className="mt-4" />
            </>
        )}
         {currentStep === steps.length - 2 && (
             <CardDescription>
                {steps[currentStep].id}: {steps[currentStep].name}
             </CardDescription>
         )}
      </CardHeader>
      <FormProvider {...methods}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent>
            <CurrentStepComponent goToStep={handleGoToStep} />
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button type="button" variant="outline" onClick={prevStep} disabled={currentStep === 0 || currentStep === steps.length - 1}>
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

             {currentStep === steps.length - 1 && (
                 <Button type="button" onClick={() => setCurrentStep(0)}>
                    Registrar otro negocio
                </Button>
            )}
          </CardFooter>
        </form>
      </FormProvider>
    </Card>
  );
}

