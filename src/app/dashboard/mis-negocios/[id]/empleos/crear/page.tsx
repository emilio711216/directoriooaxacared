'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { jobSchema, type JobFormData, jobBenefitsOptions } from '@/schemas/job.schema';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/auth-context';
import { useRouter, useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, addDoc, serverTimestamp, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { PLANES, PlanId } from '@/config/plans';
import { Loader2, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';


const jobTypeLabels: Record<JobFormData['jobType'], string> = {
    'full-time': 'Tiempo Completo',
    'part-time': 'Medio Tiempo',
    contract: 'Contrato',
    temporary: 'Temporal',
    internship: 'Pasantía / Prácticas',
};

function JobForm() {
    const { toast } = useToast();
    const { user } = useAuth();
    const router = useRouter();
    const params = useParams();
    const businessId = params.id as string;
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<JobFormData>({
        resolver: zodResolver(jobSchema),
        defaultValues: {
            title: '',
            description: '',
            jobType: undefined,
            salary: '',
            requirements: '',
            benefits: [],
            location: '',
            contactInfo: '',
        },
    });

    async function onSubmit(data: JobFormData) {
        if (!user || !businessId) {
            toast({ title: 'Error', description: 'No se pudo verificar la autenticación o el negocio.', variant: 'destructive' });
            return;
        }
        setIsSubmitting(true);
        try {
            await addDoc(collection(db, `businesses/${businessId}/jobs`), {
                ...data,
                businessId: businessId,
                createdBy: user.uid,
                createdAt: serverTimestamp(),
                status: 'active',
            });
            toast({ title: 'Éxito', description: 'La oferta de empleo ha sido publicada.' });
            router.push(`/dashboard/mis-negocios/${businessId}`);
        } catch (error: any) {
            console.error("Error creating job posting: ", error);
            toast({ title: 'Error', description: 'No se pudo publicar la oferta de empleo.', variant: 'destructive' });
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
         <Card className="max-w-3xl mx-auto">
            <CardHeader>
                <CardTitle>Publicar Nueva Oferta de Empleo</CardTitle>
                <CardDescription>Completa los detalles de la vacante que ofreces.</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <FormField
                            control={form.control}
                            name="title"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Título de la Vacante</FormLabel>
                                <FormControl>
                                    <Input placeholder="Ej. Cocinero, Desarrollador Web, Mesero" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="jobType"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Tipo de Jornada</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecciona el tipo de jornada" />
                                    </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                    {Object.entries(jobTypeLabels).map(([value, label]) => (
                                        <SelectItem key={value} value={value}>{label}</SelectItem>
                                    ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="location"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Ubicación</FormLabel>
                                <FormControl>
                                    <Input placeholder="Ej. Oaxaca de Juárez, Centro" {...field} />
                                </FormControl>
                                <FormDescription>La ciudad o zona donde se realizará el trabajo.</FormDescription>
                                <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="salary"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Salario (Opcional)</FormLabel>
                                <FormControl>
                                    <Input placeholder="Ej. $10,000 MXN mensuales, a tratar, por proyecto" {...field} />
                                </FormControl>
                                <FormDescription>Puedes especificar el salario o dejarlo como 'a tratar'.</FormDescription>
                                <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Descripción del Puesto</FormLabel>
                                <FormControl>
                                    <Textarea
                                        placeholder="Describe las responsabilidades y actividades principales del puesto."
                                        className="min-h-[120px]"
                                        {...field}
                                    />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="requirements"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Requisitos</FormLabel>
                                <FormControl>
                                    <Textarea
                                        placeholder="Lista la experiencia, habilidades o conocimientos necesarios para aplicar a la vacante."
                                        className="min-h-[120px]"
                                        {...field}
                                    />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="benefits"
                            render={() => (
                                <FormItem>
                                    <div className="mb-4">
                                        <FormLabel className="text-base">Beneficios</FormLabel>
                                        <FormDescription>
                                            Selecciona los beneficios que ofreces. Esto atrae a más candidatos.
                                        </FormDescription>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {jobBenefitsOptions.map((item) => (
                                            <FormField
                                                key={item.id}
                                                control={form.control}
                                                name="benefits"
                                                render={({ field }) => {
                                                    return (
                                                        <FormItem
                                                            key={item.id}
                                                            className="flex flex-row items-start space-x-3 space-y-0"
                                                        >
                                                            <FormControl>
                                                                <Checkbox
                                                                    checked={field.value?.includes(item.id)}
                                                                    onCheckedChange={(checked) => {
                                                                        return checked
                                                                        ? field.onChange([...(field.value || []), item.id])
                                                                        : field.onChange(
                                                                            field.value?.filter(
                                                                                (value) => value !== item.id
                                                                            )
                                                                            )
                                                                    }}
                                                                />
                                                            </FormControl>
                                                            <FormLabel className="font-normal">
                                                                {item.label}
                                                            </FormLabel>
                                                        </FormItem>
                                                    )
                                                }}
                                            />
                                        ))}
                                    </div>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="contactInfo"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Información de Contacto</FormLabel>
                                <FormControl>
                                    <Textarea
                                        placeholder="Indica cómo deben aplicar los candidatos. Ej. 'Enviar CV a correo@ejemplo.com', 'Llamar al 951-123-4567', 'Presentarse en la dirección con solicitud elaborada'."
                                        className="min-h-[100px]"
                                        {...field}
                                    />
                                </FormControl>
                                <FormDescription>Proporciona las instrucciones claras para la postulación.</FormDescription>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => router.back()}>Cancelar</Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Publicar Oferta
                            </Button>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}

// Wrapper para verificar los permisos del plan antes de mostrar el formulario
function CreateJobPage() {
    const { user, loading: authLoading } = useAuth();
    const params = useParams();
    const businessId = params.id as string;
    const router = useRouter();

    const [verificationState, setVerificationState] = useState<'loading' | 'allowed' | 'denied'>('loading');
    const [planName, setPlanName] = useState('');
    const [postsLeft, setPostsLeft] = useState(0);

    useEffect(() => {
        if (authLoading || !user || !businessId) return;

        async function verifyPlan() {
            try {
                // 1. Obtener el plan del negocio
                const businessRef = doc(db, 'businesses', businessId);
                const businessSnap = await getDoc(businessRef);
                if (!businessSnap.exists() || businessSnap.data().ownerId !== user.uid) {
                    router.push('/dashboard');
                    return;
                }

                const planId = businessSnap.data().planId as PlanId || 'gratis';
                const plan = PLANES[planId];
                setPlanName(plan.nombre);
                const maxVacantes = plan.features.maxVacantes;

                if (maxVacantes === 0) {
                    setPostsLeft(0);
                    setVerificationState('denied');
                    return;
                }

                // 2. Contar los empleos publicados en los últimos 30 días
                const thirtyDaysAgo = new Date();
                thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                const jobsQuery = query(
                    collection(db, `businesses/${businessId}/jobs`),
                    where('createdAt', '>=', Timestamp.fromDate(thirtyDaysAgo))
                );

                const querySnapshot = await getDocs(jobsQuery);
                const recentPostsCount = querySnapshot.size;
                
                if (recentPostsCount >= maxVacantes) {
                     setPostsLeft(0);
                     setVerificationState('denied');
                } else {
                     setPostsLeft(maxVacantes - recentPostsCount);
                     setVerificationState('allowed');
                }

            } catch (error) {
                console.error("Error verifying plan for job posting:", error);
                setVerificationState('denied');
            }
        }
        
        verifyPlan();

    }, [user, authLoading, businessId, router]);


    if (verificationState === 'loading') {
        return (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-muted-foreground">Verificando tu plan...</p>
            </div>
        )
    }

    if (verificationState === 'denied') {
        return (
             <Card className="max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <AlertTriangle className="text-destructive" />
                        <span>Límite de Publicaciones Alcanzado</span>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Alert variant="destructive">
                        <AlertTitle>No puedes publicar más ofertas de empleo.</AlertTitle>
                        <AlertDescription>
                            Has alcanzado el límite de publicaciones de tu plan <span className="font-bold">{planName}</span> para el ciclo actual. Para publicar más ofertas, considera mejorar tu plan.
                        </AlertDescription>
                    </Alert>
                    <div className="mt-6 flex justify-center gap-4">
                         <Button variant="outline" asChild>
                           <Link href={`/dashboard/mis-negocios/${businessId}`}>Volver al Panel</Link>
                         </Button>
                         <Button asChild>
                           <Link href={`/planes?businessId=${businessId}`}>Ver Planes</Link>
                         </Button>
                    </div>
                </CardContent>
            </Card>
        )
    }

    return <JobForm />;

}

export default CreateJobPage;
