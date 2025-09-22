
'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useForm, FormProvider, useWatch } from 'react-hook-form';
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
import { REQUIRES_PROFESSIONAL_INFO } from '@/lib/data/categorias-oax';
import Stepper from './_components/stepper';
import Step1 from './_components/step-1';
import Step2 from './_components/step-2';
import Step3 from './_components/step-3';
import StepProfessionalInfo from './_components/step-professional-info';
import Step4 from './_components/step-4';
import Step5 from './_components/step-5';
import Step6 from './_components/step-6';
import Step7 from './_components/step-7';
import Step8 from './_components/step-8';
import Step9 from './_components/step-9';
import Step10 from './_components/step-10';
import type { PlanId } from '@/config/plans';
import { PLANES } from '@/config/plans';
import { useAuth } from '@/contexts/auth-context';
import { Loader2 } from 'lucide-react';


const staticSteps = [
  { id: 'Paso 1', name: 'Plan', component: Step1, fields: ['planId', 'truequeType', 'truequeDescription'] },
  { id: 'Paso 2', name: 'Información', component: Step2, fields: ['businessName', 'description'] },
  { id: 'Paso 3', name: 'Categoría', component: Step3, fields: ['categoryId', 'subcategories', 'tags'] },
  // Step 4 (professional info) is conditional
  { id: 'Paso 4', name: 'Ubicación', component: Step4, fields: ['region', 'municipality', 'address', 'latitude', 'longitude'] },
  { id: 'Paso 5', name: 'Horarios', component: Step5, fields: ['hours'] },
  { id: 'Paso 6', name: 'Imágenes', component: Step6, fields: [] },
  { id: 'Paso 7', name: 'Servicios', component: Step7, fields: ['services', 'paymentMethods'] },
  { id: 'Paso 8', 'name': 'Revisión', component: Step8, fields: [] },
  { id: 'Paso 9', name: 'Finalizar', component: Step9, fields: ['termsAccepted'] },
  { id: 'Paso 10', name: 'Confirmación', component: Step10, fields: [] },
];

const professionalStep = { id: 'Paso 3.5', name: 'Info Profesional', component: StepProfessionalInfo, fields: ['professionalInfo']};

const RegisterBusinessFormContent = () => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const { toast } = useToast();
  
  const methods = useForm<BusinessFormData>({
    resolver: zodResolver(businessRegistrationSchema),
    mode: 'onTouched',
    defaultValues: {
      planId: 'gratis',
      businessName: '',
      description: '',
      categoryId: '',
      subcategories: [],
      tags: [],
      region: '',
      municipality: '',
      address: '',
      latitude: 17.0608,
      longitude: -96.7250,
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
      professionalInfo: {
        cedula: '',
        isPasante: false,
        institution: '',
        pasantiaYear: undefined,
      },
      termsAccepted: false,
    },
  });

  const { trigger, handleSubmit, control } = methods;

  // Set initial plan from URL params
  const searchParams = useSearchParams();
  useEffect(() => {
    const planFromUrl = searchParams.get('plan') as PlanId;
    if (planFromUrl && Object.keys(PLANES).includes(planFromUrl)) {
      methods.setValue('planId', planFromUrl);
    }
  }, [searchParams, methods]);

  const categoryId = useWatch({ control, name: 'categoryId' });
  const showProfessionalStep = REQUIRES_PROFESSIONAL_INFO.includes(categoryId);

  const steps = React.useMemo(() => {
    const allSteps = [...staticSteps];
    if (showProfessionalStep) {
      allSteps.splice(3, 0, professionalStep); // Insert professional step after category step
    }
    return allSteps;
  }, [showProfessionalStep]);
  
  const nextStep = async () => {
    const fieldsToValidate = steps[currentStepIndex].fields as (keyof BusinessFormData)[];
    
    if (fieldsToValidate.length > 0) {
        const output = await trigger(fieldsToValidate, { shouldFocus: true });
        if (!output) return;
    }

    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(step => step + 1);
    }
  };

  const prevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(step => step - 1);
    }
  };
  
  const onSubmit = (data: BusinessFormData) => {
    // Filter out professionalInfo if not needed
    if (!REQUIRES_PROFESSIONAL_INFO.includes(data.categoryId)) {
      delete (data as Partial<BusinessFormData>).professionalInfo;
    }
    console.log('Form data submitted:', data);
    toast({
        title: '¡Negocio Registrado! (Simulación)',
        description: 'En un caso real, tus datos se habrían enviado para revisión.',
    });
    nextStep(); // Advance to confirmation step
  };
  
  const handleGoToStep = (stepIndex: number) => {
    if (stepIndex >= 0 && stepIndex < currentStepIndex) {
      setCurrentStepIndex(stepIndex);
    }
  };
  
  const CurrentStepComponent = steps[currentStepIndex].component;
  const isFinalizingStep = currentStepIndex === steps.length - 2;
  const isConfirmationStep = currentStepIndex === steps.length - 1;

  // The stepper UI should not show the conditional step to avoid confusion
  const stepperDisplaySteps = staticSteps.slice(0, staticSteps.length - 1);
  // Find current "visual" step for the stepper
  const currentVisualStep = staticSteps.findIndex(s => s.id === steps[currentStepIndex].id);

  return (
     <FormProvider {...methods}>
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Registra tu Negocio</CardTitle>
          {!isConfirmationStep ? (
            <div className="mt-4">
               <Stepper steps={stepperDisplaySteps} currentStep={currentVisualStep >= 0 ? currentVisualStep : currentStepIndex} goToStep={handleGoToStep} />
            </div>
          ) : (
            <CardDescription>¡Registro completado!</CardDescription>
          )}
        </CardHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="min-h-[400px]">
            <CurrentStepComponent goToStep={handleGoToStep} />
          </CardContent>
          
          {!isConfirmationStep && (
            <CardFooter className="flex justify-between">
              <Button type="button" variant="outline" onClick={prevStep} disabled={currentStepIndex === 0}>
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
                setCurrentStepIndex(0)
               }}>
                  Registrar otro negocio
              </Button>
            </CardFooter>
          )}
        </form>
      </Card>
    </FormProvider>
  );
}


function AuthWrapper() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!loading && !user) {
      const plan = searchParams.get('plan');
      const redirectUrl = plan ? `/acceso?plan=${plan}&redirect=/dashboard/registrar-negocio` : `/acceso?redirect=/dashboard/registrar-negocio`;
      router.push(redirectUrl);
    }
  }, [user, loading, router, searchParams]);

  if (loading || !user) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return <RegisterBusinessFormContent />;
}

export default function RegisterBusinessPage() {
  return (
    <React.Suspense fallback={
        <div className="flex h-96 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    }>
      <AuthWrapper />
    </React.Suspense>
  )
}
