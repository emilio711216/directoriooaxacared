
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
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
import { doc, updateDoc, getDoc, Timestamp } from 'firebase/firestore';
import { PLANES, PlanId } from '@/config/plans';

const staticSteps = [
  { id: 'Paso 1', name: 'Plan', component: Step1, fields: ['planId', 'truequeType', 'truequeDescription'] },
  { id: 'Paso 2', name: 'Información', component: Step2, fields: ['name', 'description', 'contact'] },
  { id: 'Paso 3', name: 'Categoría', component: Step3, fields: ['categoryId', 'subcategories', 'tags'] },
  { id: 'Paso 4', name: 'Ubicación', component: Step4, fields: ['location'] },
  { id: 'Paso 5', name: 'Horarios', component: Step5, fields: ['schedule'] },
  { id: 'Paso 6', name: 'Imágenes', component: Step6, fields: ['images'] },
  { id: 'Paso 7', name: 'Servicios', component: Step7, fields: ['services', 'paymentMethods'] },
  { id: 'Paso 8', 'name': 'Revisión', component: Step8, fields: [] },
  { id: 'Paso 9', name: 'Finalizar', component: Step9, fields: ['termsAccepted'] },
];
const professionalStep = { id: 'Paso 3.5', name: 'Info Profesional', component: StepProfessionalInfo, fields: ['professionalInfo']};
const defaultCoverImage = 'https://i.imgur.com/jtXw1qO.png';

const defaultValues: Omit<BusinessFormData, 'ownerId'> = {
  planId: 'gratis',
  name: '',
  description: '',
  contact: { phone: '', whatsapp: '', email: '', website: '', instagram: '', facebook: '', x: '', tiktok: '', telegram: '' },
  categoryId: '',
  subcategories: [],
  tags: [],
  location: { region: '', municipality: '', address: '', lat: 17.0608, lng: -96.7250 },
  images: { logoUrl: '', coverUrl: defaultCoverImage, gallery: [] },
  schedule: [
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
  professionalInfo: { cedula: '', isPasante: false, institution: '', pasantiaYear: undefined, isOrganization: false },
  truequeType: undefined,
  truequeDescription: '',
  termsAccepted: false,
};


interface BusinessFormContentProps {
    initialData: BusinessFormData;
    businessId: string;
}

// This is the core form component, now generalized for editing.
const BusinessFormContent: React.FC<BusinessFormContentProps> = ({ initialData, businessId }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const searchParams = useSearchParams();
  
  const methods = useForm<BusinessFormData>({
    resolver: zodResolver(businessRegistrationSchema),
    mode: 'onTouched',
    defaultValues: initialData,
  });

  const { trigger, handleSubmit, reset } = methods;

  useEffect(() => {
    const planFromUrl = searchParams.get('plan') as PlanId;
    const dataToReset: BusinessFormData = { ...initialData, termsAccepted: true };
    
    if (planFromUrl && Object.keys(PLANES).includes(planFromUrl)) {
        dataToReset.planId = planFromUrl;
        toast({
            title: `Plan ${PLANES[planFromUrl].nombre} seleccionado`,
            description: "Completa la información adicional para tu nuevo plan.",
        })
    }
    reset(dataToReset);
  }, [initialData, reset, searchParams, toast]);

  const categoryId = methods.watch('categoryId');
  const showProfessionalStep = REQUIRES_PROFESSIONAL_INFO.includes(categoryId);

  const steps = React.useMemo(() => {
    let allSteps = [...staticSteps];
     if (showProfessionalStep) {
      allSteps.splice(3, 0, professionalStep);
    }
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
    
    setIsSubmitting(true);

    try {
        // En una implementación real, tendríamos un endpoint PATCH /api/business/update
        // Por simplicidad de la auditoría, usamos un updateDoc aquí, pero en un caso real
        // se haría una llamada a una API protegida que haga esto en el servidor.
        const businessRef = doc(db, 'businesses', businessId);
        await updateDoc(businessRef, { ...data, updatedAt: new Date() } as any);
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

  const stepperDisplaySteps = steps.slice(0, steps.length - 1);
  const currentVisualStep = steps.findIndex(s => s.id === steps[currentStepIndex].id);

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
  const { toast } = useToast();
  
  const [initialData, setInitialData] = useState<BusinessFormData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      const currentUrl = `/dashboard/mis-negocios/${businessId}/editar${window.location.search}`;
      router.push(`/acceso?redirect=${encodeURIComponent(currentUrl)}`);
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
                
                // Firestore rules should handle this, but an extra check is good.
                if (data.ownerId !== user.uid && !data.owners?.includes(user.uid)) {
                   toast({ title: 'Acceso Denegado', description: 'No tienes permiso para editar este negocio.', variant: 'destructive' });
                   router.push('/dashboard/mis-negocios');
                   return;
                }

                 Object.keys(data).forEach(key => {
                    if (data[key] instanceof Timestamp) {
                        data[key] = data[key].toDate();
                    }
                });
                
                const sanitizedData: BusinessFormData = {
                  ...defaultValues,
                  planId: data.planId || 'gratis',
                  name: data.name || '',
                  description: data.description || '',
                  contact: { ...defaultValues.contact, ...data.contact },
                  categoryId: data.categoryId || '',
                  subcategories: data.subcategories || [],
                  tags: data.tags || [],
                  location: { ...defaultValues.location, ...data.location },
                  images: { ...defaultValues.images, ...data.images },
                  schedule: data.schedule || defaultValues.schedule,
                  services: data.services || [],
                  paymentMethods: data.paymentMethods || [],
                  professionalInfo: data.professionalInfo || defaultValues.professionalInfo,
                  truequeType: data.truequeType,
                  truequeDescription: data.truequeDescription || '',
                  termsAccepted: true, // Assumed true for existing businesses
                  ownerId: data.ownerId, // Pass ownerId to preserve it
                  owners: data.owners,   // Pass owners to preserve it
                };

                setInitialData(sanitizedData);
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

  }, [user, authLoading, businessId, router, toast]);

  if (loading || authLoading || !initialData) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-4">Cargando información del negocio...</span>
      </div>
    );
  }

  return <BusinessFormContent initialData={initialData} businessId={businessId} />;
}

function EditBusinessPageWrapper() {
  return (
    <React.Suspense fallback={
        <div className="flex h-96 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    }>
        <EditBusinessPage />
    </React.Suspense>
  )
}

export default EditBusinessPageWrapper;

    