
'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter, useParams } from 'next/navigation';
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
import Stepper from '@/app/dashboard/registrar-negocio/_components/stepper';
import Step1 from '@/app/dashboard/registrar-negocio/_components/step-1';
import Step2 from '@/app/dashboard/registrar-negocio/_components/step-2';
import Step3 from '@/app/dashboard/registrar-negocio/_components/step-3';
import StepProfessionalInfo from '@/app/dashboard/registrar-negocio/_components/step-professional-info';
import Step4 from '@/app/dashboard/registrar-negocio/_components/step-4';
import Step5 from '@/app/dashboard/registrar-negocio/_components/step-5';
import Step6 from '@/app/dashboard/registrar-negocio/_components/step-6';
import Step7 from '@/app/dashboard/registrar-negocio/_components/step-7';
import Step8 from '@/app/dashboard/registrar-negocio/_components/step-8';
import Step9 from '@/app/dashboard/registrar-negocio/_components/step-9';
import { useAuth } from '@/contexts/auth-context';
import { Loader2 } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp, doc, updateDoc, getDoc, Timestamp } from 'firebase/firestore';
import Link from 'next/link';

// NOTE: These steps are duplicated from the create page. Ideally, they would be in a shared file.
const staticSteps = [
  { id: 'Paso 1', name: 'Plan', component: Step1, fields: ['planId', 'truequeType', 'truequeDescription'] },
  { id: 'Paso 2', name: 'Información', component: Step2, fields: ['businessName', 'description', 'phone', 'website', 'instagram', 'facebook', 'x', 'tiktok', 'whatsapp', 'telegram'] },
  { id: 'Paso 3', name: 'Categoría', component: Step3, fields: ['categoryId', 'subcategories', 'tags'] },
  { id: 'Paso 4', name: 'Ubicación', component: Step4, fields: ['region', 'municipality', 'address', 'latitude', 'longitude'] },
  { id: 'Paso 5', name: 'Horarios', component: Step5, fields: ['hours'] },
  { id: 'Paso 6', name: 'Imágenes', component: Step6, fields: [] },
  { id: 'Paso 7', name: 'Servicios', component: Step7, fields: ['services', 'paymentMethods'] },
  { id: 'Paso 8', 'name': 'Revisión', component: Step8, fields: [] },
  { id: 'Paso 9', name: 'Finalizar', component: Step9, fields: ['termsAccepted'] },
];
const professionalStep = { id: 'Paso 3.5', name: 'Info Profesional', component: StepProfessionalInfo, fields: ['professionalInfo']};


interface BusinessFormContentProps {
    mode: 'create' | 'edit';
    initialData?: BusinessFormData | null;
    businessId?: string;
}

// This is the core form component, now generalized.
const BusinessFormContent: React.FC<BusinessFormContentProps> = ({ mode, initialData, businessId }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();
  const router = useRouter();
  
  const methods = useForm<BusinessFormData>({
    resolver: zodResolver(businessRegistrationSchema),
    mode: 'onTouched',
    defaultValues: initialData || undefined
  });

  const { trigger, handleSubmit, control, reset } = methods;

  useEffect(() => {
    if (initialData) {
        const dataWithAcceptedTerms = { ...initialData, termsAccepted: true };
        reset(dataWithAcceptedTerms);
    }
  }, [initialData, reset]);

  const categoryId = methods.watch('categoryId');
  const showProfessionalStep = REQUIRES_PROFESSIONAL_INFO.includes(categoryId);

  const steps = React.useMemo(() => {
    let allSteps = [
        staticSteps[0], staticSteps[1], staticSteps[2],
        // Conditionally insert professional step
        ...(showProfessionalStep ? [professionalStep] : []),
        ...staticSteps.slice(3) // The rest of the steps
    ];
    return allSteps;
  }, [showProfessionalStep]);
  
  const nextStep = async () => {
    const currentFields = steps[currentStepIndex].fields;
    const fieldsToValidate = currentFields as (keyof BusinessFormData)[];
    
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
        toast({ title: 'Error de Autenticación', description: 'Debes iniciar sesión para editar.', variant: 'destructive' });
        return;
    }
     if (mode === 'create') {
        // This logic should not be hit from the edit page, but as a safeguard.
        toast({ title: 'Error', description: 'Función de creación no disponible aquí.', variant: 'destructive' });
        return;
    }
    if (!businessId) {
        toast({ title: 'Error', description: 'No se encontró el ID del negocio a editar.', variant: 'destructive' });
        return;
    }
    
    setIsSubmitting(true);

    try {
        const businessData: Partial<BusinessFormData> = { ...data };
        if (!REQUIRES_PROFESSIONAL_INFO.includes(data.categoryId)) {
            delete businessData.professionalInfo;
        }

        const businessRef = doc(db, 'businesses', businessId);
        await updateDoc(businessRef, businessData as any);
        toast({
            title: '¡Negocio Actualizado!',
            description: 'Los cambios han sido guardados correctamente.',
        });
        router.push(`/dashboard/mis-negocios/${businessId}`);

    } catch (error) {
        console.error('Error updating business:', error);
        toast({ title: 'Error al Actualizar', description: 'Hubo un problema al guardar los cambios.', variant: 'destructive' });
    } finally {
        setIsSubmitting(false);
    }
  };
  
  const handleGoToStep = (stepIndex: number) => {
    if (stepIndex >= 0 && stepIndex < currentStepIndex) {
      setCurrentStepIndex(stepIndex);
    }
  };
  
  const CurrentStepComponent = steps[currentStepIndex]?.component;
  if (!CurrentStepComponent) {
      return <div className="flex h-96 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  const isFinalizingStep = currentStepIndex === steps.length - 1;

  const stepperDisplaySteps = staticSteps.slice(0, staticSteps.length - 2); // Omit revision and finalization
  const visualStepId = steps[currentStepIndex]?.id;
  const currentVisualStep = stepperDisplaySteps.findIndex(s => s.id === visualStepId);

  return (
     <FormProvider {...methods}>
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Editar Negocio</CardTitle>
          <div className="mt-4">
            <Stepper steps={stepperDisplaySteps} currentStep={currentVisualStep >= 0 ? currentVisualStep : 0} goToStep={handleGoToStep} />
          </div>
        </CardHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="min-h-[400px]">
            <CurrentStepComponent goToStep={handleGoToStep} />
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button type="button" variant="outline" onClick={prevStep} disabled={currentStepIndex === 0}>
              Anterior
            </Button>
            {isFinalizingStep ? (
               <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Guardar Cambios
               </Button>
            ) : (
               <Button type="button" onClick={nextStep}>
                  Siguiente
               </Button>
            )}
          </CardFooter>
        </form>
      </Card>
    </FormProvider>
  );
}

// Wrapper to fetch data and handle auth/loading states
function EditBusinessPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const businessId = params.id as string;
  
  const [initialData, setInitialData] = useState<BusinessFormData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push(`/acceso?redirect=${encodeURIComponent(`/dashboard/mis-negocios/${businessId}/editar`)}`);
      return;
    }
    if (!businessId) {
        setLoading(false);
        return;
    }

    const fetchBusinessData = async () => {
        try {
            const docRef = doc(db, 'businesses', businessId);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                const data = docSnap.data();
                // Security check: ensure the current user owns this business
                if (data.ownerId !== user.uid) {
                   toast({ title: 'Acceso Denegado', description: 'No tienes permiso para editar este negocio.', variant: 'destructive' });
                   router.push('/dashboard/mis-negocios');
                   return;
                }

                // Convert Firestore Timestamps to JS Dates if necessary
                 Object.keys(data).forEach(key => {
                    if (data[key] instanceof Timestamp) {
                        data[key] = data[key].toDate();
                    }
                });

                setInitialData(data as BusinessFormData);
            } else {
                 toast({ title: 'Error', description: 'No se encontró el negocio.', variant: 'destructive' });
                 router.push('/dashboard/mis-negocios');
            }
        } catch (error) {
            console.error(error);
            toast({ title: 'Error', description: 'No se pudo cargar la información del negocio.', variant: 'destructive' });
            router.push('/dashboard/mis-negocios');
        } finally {
            setLoading(false);
        }
    };

    fetchBusinessData();

  }, [user, authLoading, businessId, router]);

  if (loading || authLoading || !initialData) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-4">Cargando información del negocio...</span>
      </div>
    );
  }

  return <BusinessFormContent mode="edit" initialData={initialData} businessId={businessId} />;
}

export default EditBusinessPage;
