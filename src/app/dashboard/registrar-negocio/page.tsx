
'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter, useParams } from 'next/navigation';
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
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp, doc, updateDoc, getDoc } from 'firebase/firestore';


const staticSteps = [
  { id: 'Paso 1', name: 'Plan', component: Step1, fields: ['planId', 'truequeType', 'truequeDescription'] },
  { id: 'Paso 2', name: 'Información', component: Step2, fields: ['businessName', 'description', 'phone', 'website', 'instagram', 'facebook', 'x', 'tiktok', 'whatsapp', 'telegram'] },
  { id: 'Paso 3', name: 'Categoría', component: Step3, fields: ['categoryId', 'subcategories', 'tags'] },
  // Step 4 (professional info) is conditional
  { id: 'Paso 4', name: 'Ubicación', component: Step4, fields: ['region', 'municipality', 'address', 'latitude', 'longitude'] },
  { id: 'Paso 5', name: 'Horarios', component: Step5, fields: ['hours'] },
  { id: 'Paso 6', name: 'Imágenes', component: Step6, fields: ['logoUrl', 'coverImageUrl', 'galleryImageUrls'] },
  { id: 'Paso 7', name: 'Servicios', component: Step7, fields: ['services', 'paymentMethods'] },
  { id: 'Paso 8', 'name': 'Revisión', component: Step8, fields: [] },
  { id: 'Paso 9', name: 'Finalizar', component: Step9, fields: ['termsAccepted'] },
  { id: 'Paso 10', name: 'Confirmación', component: Step10, fields: [] },
];

const professionalStep = { id: 'Paso 3.5', name: 'Info Profesional', component: StepProfessionalInfo, fields: ['professionalInfo']};

const defaultValues: BusinessFormData = {
  planId: 'gratis',
  businessName: '',
  description: '',
  phone: '',
  website: '',
  instagram: '',
  facebook: '',
  x: '',
  tiktok: '',
  whatsapp: '',
  telegram: '',
  categoryId: '',
  subcategories: [],
  tags: [],
  region: '',
  municipality: '',
  address: '',
  latitude: 17.0608,
  longitude: -96.7250,
  logoUrl: '',
  coverImageUrl: '',
  galleryImageUrls: [],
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
    isOrganization: false,
  },
  termsAccepted: false,
};


interface BusinessFormContentProps {
    mode: 'create' | 'edit';
    initialData?: BusinessFormData;
    businessId?: string;
}


const BusinessFormContent: React.FC<BusinessFormContentProps> = ({ mode, initialData, businessId }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();
  const router = useRouter();
  
  const methods = useForm<BusinessFormData>({
    resolver: zodResolver(businessRegistrationSchema),
    mode: 'onTouched',
    defaultValues: initialData || defaultValues,
  });

  const { trigger, handleSubmit, control, reset } = methods;

  // Set initial plan from URL params in create mode
  const searchParams = useSearchParams();
  useEffect(() => {
    if (mode === 'create') {
        const planFromUrl = searchParams.get('plan') as PlanId;
        if (planFromUrl && Object.keys(PLANES).includes(planFromUrl)) {
            methods.setValue('planId', planFromUrl);
        }
    }
  }, [searchParams, methods, mode]);

  useEffect(() => {
    if (initialData) {
        reset(initialData);
    }
  }, [initialData, reset]);

  const categoryId = methods.watch('categoryId');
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
  
  const onSubmit = async (data: BusinessFormData) => {
    if (!user) {
        toast({
            title: 'Error de Autenticación',
            description: 'Debes iniciar sesión para registrar un negocio.',
            variant: 'destructive',
        });
        return;
    }
    
    setIsSubmitting(true);

    try {
        const businessData = { ...data };
        // Filter out professionalInfo if not needed
        if (!REQUIRES_PROFESSIONAL_INFO.includes(data.categoryId)) {
            delete (businessData as Partial<BusinessFormData>).professionalInfo;
        }

        if (mode === 'edit' && businessId) {
            const businessRef = doc(db, 'businesses', businessId);
            await updateDoc(businessRef, businessData);
            toast({
                title: '¡Negocio Actualizado!',
                description: 'Los cambios han sido guardados correctamente.',
            });
            router.push(`/dashboard/mis-negocios/${businessId}`);

        } else {
            await addDoc(collection(db, 'businesses'), {
                ...businessData,
                ownerId: user.uid,
                createdAt: serverTimestamp(),
                status: 'pending_review',
            });
            toast({
                title: '¡Negocio Registrado!',
                description: 'Tus datos han sido guardados y están pendientes de revisión.',
            });
            nextStep(); // Advance to confirmation step
        }

    } catch (error) {
        console.error('Error saving business:', error);
        toast({
            title: 'Error al Guardar',
            description: 'Hubo un problema al guardar tu negocio. Por favor, inténtalo de nuevo.',
            variant: 'destructive',
        });
    } finally {
        setIsSubmitting(false);
    }
  };
  
  const handleGoToStep = (stepIndex: number) => {
    if (stepIndex >= 0 && stepIndex < currentStepIndex) {
      setCurrentStepIndex(stepIndex);
    }
  };
  
  const CurrentStepComponent = steps[currentStepIndex].component;
  const isFinalizingStep = currentStepIndex === steps.length - 2;
  const isConfirmationStep = currentStepIndex === steps.length - 1;

  const stepperDisplaySteps = staticSteps.slice(0, staticSteps.length - 1);
  const currentVisualStep = staticSteps.findIndex(s => s.id === steps[currentStepIndex].id);

  return (
     <FormProvider {...methods}>
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>{mode === 'create' ? 'Registra tu Negocio' : 'Editar Negocio'}</CardTitle>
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
                 <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {mode === 'create' ? 'Finalizar y Confirmar' : 'Guardar Cambios'}
                 </Button>
              ) : (
                 <Button type="button" onClick={nextStep}>
                    Siguiente
                 </Button>
              )}
            </CardFooter>
          )}

           {isConfirmationStep && (
            <CardFooter className="flex justify-end gap-2">
               <Button type="button" asChild variant="outline">
                  <Link href="/dashboard/mis-negocios">Ver mis negocios</Link>
               </Button>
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
      const redirectPath = plan ? `/dashboard/registrar-negocio?plan=${plan}` : '/dashboard/registrar-negocio';
      router.push(`/acceso?redirect=${encodeURIComponent(redirectPath)}`);
    }
  }, [user, loading, router, searchParams]);

  if (loading || !user) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return <BusinessFormContent mode="create" />;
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
