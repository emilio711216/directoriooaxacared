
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
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { businessRegistrationSchema, type BusinessFormData } from '@/schemas/businessRegistration.schema';
import Stepper from './_components/stepper';
import Step1 from './_components/step-1';
import Step2 from './_components/step-2';
import Step3 from './_components/step-3';
import Step4 from './_components/step-4';
import Step5 from './_components/step-5';
import Step6 from './_components/step-6';
import Step7 from './_components/step-7';
import Step8 from './_components/step-8';
import Step9 from './_components/step-9';
import Step10 from './_components/step-10';


const steps = [
  { id: 'Paso 1', name: 'Plan', component: Step1, fields: ['planId'] },
  { id: 'Paso 2', name: 'Información', component: Step2, fields: ['businessName', 'description'] },
  { id: 'Paso 3', name: 'Categoría', component: Step3, fields: ['category', 'tags'] },
  { id: 'Paso 4', name: 'Ubicación', component: Step4, fields: ['region', 'municipality', 'address'] },
  { id: 'Paso 5', name: 'Horarios', component: Step5, fields: ['hours'] },
  { id: 'Paso 6', name: 'Imágenes', component: Step6, fields: [] },
  { id: 'Paso 7', name: 'Servicios', component: Step7, fields: ['services', 'paymentMethods'] },
  { id: 'Paso 8', name: 'Revisión', component: Step8, fields: [] },
  { id: 'Paso 9', name: 'Finalizar', component: Step9, fields: ['termsAccepted'] },
  { id: 'Paso 10', name: 'Confirmación', component: Step10, fields: [] },
];

export default function RegisterBusinessPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const { toast } = useToast();
  
  const methods = useForm<BusinessFormData>({
    resolver: zodResolver(businessRegistrationSchema),
    mode: 'onTouched',
    defaultValues: {
      planId: 'gratis',
      businessName: '',
      description: '',
      category: '',
      tags: [],
      region: '',
      municipality: '',
      address: '',
      hours: [
        { day: 'Lunes', isOpen: true, open: '09:00', close: '18:00' },
        { day: 'Martes', isOpen: true, open: '09:00', close: '18:00' },
        { day: 'Miércoles', isOpen: true, open: '09:00', close: '18:00' },
        { day: 'Jueves', isOpen: true, open: '09:00', close: '18:00' },
        { day: 'Viernes', isOpen: true, open: '09:00', close: '18:00' },
        { day: 'Sábado', isOpen: false, open: '', close: '' },
        { day: 'Domingo', isOpen: false, open: '', close: '' },
      ],
      services: [],
      paymentMethods: [],
      termsAccepted: false,
    },
  });

  const { handleSubmit, trigger } = methods;

  const nextStep = async () => {
    const fieldsToValidate = steps[currentStep].fields as (keyof BusinessFormData)[];
    
    // Only trigger validation if there are fields to validate for the current step
    if (fieldsToValidate.length > 0) {
        const output = await trigger(fieldsToValidate, { shouldFocus: true });
        if (!output) return;
    }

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
    // This function will only be called when the final submit button is clicked.
    console.log('Form data submitted:', data);
    toast({
        title: '¡Negocio Registrado!',
        description: 'Tu negocio ha sido registrado exitosamente (simulación).',
    });
    // Advance to the final confirmation step
    setCurrentStep(steps.length - 1);
  };
  
  const handleGoToStep = (step: number) => {
    // Allow navigation only to previously completed steps
    if (step >= 0 && step < currentStep) {
      setCurrentStep(step);
    }
  };
  
  const CurrentStepComponent = steps[currentStep].component;
  const isFinalizingStep = currentStep === steps.length - 2;
  const isConfirmationStep = currentStep === steps.length - 1;


  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>Registra tu Negocio</CardTitle>
        {!isConfirmationStep ? (
          <div className="mt-4">
             <Stepper steps={steps} currentStep={currentStep} goToStep={handleGoToStep} />
          </div>
        ) : (
          <CardDescription>¡Registro completado!</CardDescription>
        )}
      </CardHeader>
      <FormProvider {...methods}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="min-h-[400px]">
            <CurrentStepComponent goToStep={handleGoToStep} />
          </CardContent>
          
          {!isConfirmationStep && (
            <CardFooter className="flex justify-between">
              <Button type="button" variant="outline" onClick={prevStep} disabled={currentStep === 0}>
                Anterior
              </Button>
              {isFinalizingStep ? (
                 <Button type="submit">
                    Finalizar y Confirmar
                 </Button>
              ) : (
                 <Button type="button" onClick={nextStep}>
                    Siguiente
                 </Button>
              )}
            </CardFooter>
          )}

           {isConfirmationStep && (
            <CardFooter className="flex justify-end">
               <Button type="button" onClick={() => {
                methods.reset();
                setCurrentStep(0)
               }}>
                  Registrar otro negocio
              </Button>
            </CardFooter>
          )}
        </form>
      </FormProvider>
    </Card>
  );
}
