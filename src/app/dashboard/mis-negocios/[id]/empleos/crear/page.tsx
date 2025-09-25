
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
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
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { useState, useEffect, Suspense } from 'react';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, addDoc, serverTimestamp, query, where, getDocs, Timestamp, updateDoc } from 'firebase/firestore';
import { PLANES, PlanId } from '@/config/plans';
import { Loader2, AlertTriangle, PlusCircle, Trash2, Calendar as CalendarIcon } from 'lucide-react';
import Link from 'next/link';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const jobTypeLabels: Record<Extract<JobFormData, 'jobType'>['jobType'], string> = {
    'tiempo-completo': 'Tiempo Completo',
    'medio-tiempo': 'Medio Tiempo',
    'temporal': 'Temporal',
    'por-proyecto': 'Por Proyecto',
};
const modalityLabels: Record<Extract<JobFormData, 'modality'>['modality'], string> = {
    'presencial': 'Presencial',
    'remoto': 'Remoto',
    'hibrido': 'Híbrido',
};
const seniorityLabels: Record<Extract<JobFormData, 'seniority'>['seniority'], string> = {
    'junior': 'Junior / Principiante',
    'semi-senior': 'Semi-Senior / Intermedio',
    'senior': 'Senior / Experto',
};
const shiftLabels: Record<Extract<JobFormData, 'shift'>['shift'], string> = {
    'matutino': 'Matutino',
    'vespertino': 'Vespertino',
    'nocturno': 'Nocturno',
    'mixto': 'Mixto / Rolado',
}
const paymentTypeLabels: Record<Extract<JobFormData, 'paymentType'>['paymentType'], string> = {
    'mensual': 'Mensual',
    'quincenal': 'Quincenal',
    'semanal': 'Semanal',
    'por-hora': 'Por Hora',
};

function ReplicableInput({ name, control, label, placeholder }: { name: "skills" | "responsibilities"; control: any; label: string; placeholder: string; }) {
    const { fields, append, remove } = useFieldArray({ control, name });

    return (
        <div className="space-y-4">
            <FormLabel>{label}</FormLabel>
            {fields.map((field, index) => (
                <div key={field.id} className="flex items-center gap-2">
                    <FormField
                        control={control}
                        name={`${name}.${index}.value`}
                        render={({ field }) => (
                            <FormItem className="flex-grow">
                                <FormControl>
                                    <Input {...field} placeholder={`${placeholder} #${index + 1}`} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={() => append({ value: "" })}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Añadir
            </Button>
            <FormMessage />
        </div>
    );
}

interface JobFormProps {
    initialData?: JobFormData;
    jobId?: string;
}

function JobForm({ initialData, jobId }: JobFormProps) {
    const { toast } = useToast();
    const { user } = useAuth();
    const router = useRouter();
    const params = useParams();
    const businessId = params.id as string;
    const [isSubmitting, setIsSubmitting] = useState(false);

    const isEditMode = !!initialData && !!jobId;

    const form = useForm<JobFormData>({
        resolver: zodResolver(jobSchema),
        defaultValues: initialData || {
            title: '',
            description: '',
            category: '',
            status: 'active',
            jobType: undefined,
            modality: undefined,
            seniority: undefined,
            shift: undefined,
            positions: 1,
            location: '',
            address: '',
            salary: '',
            paymentType: undefined,
            benefits: [],
            minExperience: '',
            education: '',
            skills: [{ value: '' }],
            responsibilities: [{ value: '' }],
            applyUrl: '',
            applyEmail: '',
            contactInfo: '',
            tags: [],
        },
    });

    async function onSubmit(data: JobFormData) {
        if (!user || !businessId) {
            toast({ title: 'Error', description: 'No se pudo verificar la autenticación o el negocio.', variant: 'destructive' });
            return;
        }
        setIsSubmitting(true);
        try {
            const jobData: any = {
                ...data,
                skills: data.skills.map(s => s.value).map(v => v.trim()).filter(Boolean),
                responsibilities: data.responsibilities.map(r => r.value).map(v => v.trim()).filter(Boolean),
                tags: data.tags?.map(t => t.trim()).filter(Boolean) || [],
                businessId: businessId,
                createdBy: user.uid,
                updatedAt: serverTimestamp(),
            }

            if (data.expiresAt) {
                jobData.expiresAt = Timestamp.fromDate(data.expiresAt);
            }

            if (isEditMode) {
                const jobRef = doc(db, `businesses/${businessId}/jobs`, jobId);
                await updateDoc(jobRef, jobData);
                toast({ title: 'Éxito', description: 'La oferta de empleo ha sido actualizada.' });
            } else {
                jobData.createdAt = serverTimestamp();
                await addDoc(collection(db, `businesses/${businessId}/jobs`), jobData);
                toast({ title: 'Éxito', description: 'La oferta de empleo ha sido publicada.' });
            }
            
            router.push(`/dashboard/mis-negocios/${businessId}`);
        } catch (error: any) {
            console.error("Error saving job posting: ", error);
            toast({ title: 'Error', description: 'No se pudo guardar la oferta de empleo.', variant: 'destructive' });
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
         <Card className="max-w-4xl mx-auto">
            <CardHeader>
                <CardTitle>{isEditMode ? 'Editar Oferta de Empleo' : 'Publicar Nueva Oferta de Empleo'}</CardTitle>
                <CardDescription>Completa los detalles de la vacante que ofreces.</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form 
                        onSubmit={form.handleSubmit(
                            onSubmit,
                            (errors) => {
                              console.error('Zod/RHF errors:', errors);
                              const firstError = Object.values(errors)[0] as any;
                              const message = firstError?.message || 'Revisa los campos marcados en rojo.';
                              toast({
                                title: 'No se pudo publicar',
                                description: message,
                                variant: 'destructive',
                              });
                            }
                        )}
                        className="space-y-8"
                    >
                        
                        {/* Sección Esenciales */}
                        <div className="space-y-6 p-6 border rounded-lg">
                           <h3 className="text-lg font-semibold">Información Esencial</h3>
                            <FormField control={form.control} name="title" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Título de la Vacante</FormLabel>
                                    <FormControl><Input placeholder="Ej. Cocinero, Desarrollador Web" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                             <div className="grid md:grid-cols-2 gap-6">
                                <FormField control={form.control} name="category" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Categoría / Área</FormLabel>
                                        <FormControl><Input placeholder="Ej. Restaurante, Tecnología, Ventas" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="expiresAt" render={({ field }) => (
                                    <FormItem className="flex flex-col">
                                        <FormLabel>Fecha de Expiración (Opcional)</FormLabel>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <FormControl>
                                                    <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                                        {field.value ? format(field.value, "PPP") : <span>Elige una fecha</span>}
                                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                    </Button>
                                                </FormControl>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0" align="start">
                                                <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                                            </PopoverContent>
                                        </Popover>
                                        <FormDescription className="text-xs">La vacante se ocultará después de esta fecha.</FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                             </div>
                            <FormField control={form.control} name="description" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Descripción del Puesto</FormLabel>
                                    <FormControl><Textarea placeholder="Describe las responsabilidades y el rol general." className="min-h-[120px]" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                        </div>

                        {/* Sección Puesto y Modalidad */}
                        <div className="space-y-6 p-6 border rounded-lg">
                           <h3 className="text-lg font-semibold">Puesto y Modalidad</h3>
                           <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                                <FormField control={form.control} name="jobType" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Tipo de Puesto</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <FormControl><SelectTrigger><SelectValue placeholder="Selecciona..." /></SelectTrigger></FormControl>
                                            <SelectContent>
                                                {Object.entries(jobTypeLabels).map(([val, lab]) => <SelectItem key={val} value={val}>{lab}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="modality" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Modalidad</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <FormControl><SelectTrigger><SelectValue placeholder="Selecciona..." /></SelectTrigger></FormControl>
                                            <SelectContent>
                                                 {Object.entries(modalityLabels).map(([val, lab]) => <SelectItem key={val} value={val}>{lab}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="seniority" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Seniority</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <FormControl><SelectTrigger><SelectValue placeholder="Selecciona..." /></SelectTrigger></FormControl>
                                            <SelectContent>
                                                 {Object.entries(seniorityLabels).map(([val, lab]) => <SelectItem key={val} value={val}>{lab}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="shift" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Turno</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <FormControl><SelectTrigger><SelectValue placeholder="Selecciona..." /></SelectTrigger></FormControl>
                                            <SelectContent>
                                                 {Object.entries(shiftLabels).map(([val, lab]) => <SelectItem key={val} value={val}>{lab}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                 <FormField control={form.control} name="positions" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Número de Vacantes</FormLabel>
                                        <FormControl><Input type="number" min="1" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                           </div>
                        </div>

                         {/* Sección Ubicación y Compensación */}
                        <div className="space-y-6 p-6 border rounded-lg">
                            <h3 className="text-lg font-semibold">Ubicación y Compensación</h3>
                             <div className="grid md:grid-cols-2 gap-6">
                                <FormField control={form.control} name="location" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Ciudad / Municipio</FormLabel>
                                        <FormControl><Input placeholder="Ej. Oaxaca de Juárez" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="address" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Dirección (Opcional)</FormLabel>
                                        <FormControl><Input placeholder="Ej. Colonia Reforma" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="salary" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Salario</FormLabel>
                                        <FormControl><Input placeholder="Ej. $10,000 - $12,000 MXN, A tratar, etc." {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="paymentType" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Tipo de Pago</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <FormControl><SelectTrigger><SelectValue placeholder="Selecciona..." /></SelectTrigger></FormControl>
                                            <SelectContent>
                                                {Object.entries(paymentTypeLabels).map(([val, lab]) => <SelectItem key={val} value={val}>{lab}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                             </div>
                             <FormField control={form.control} name="benefits" render={() => (
                                <FormItem>
                                    <FormLabel>Prestaciones y Beneficios</FormLabel>
                                    <FormDescription>Selecciona los beneficios que ofreces.</FormDescription>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                                        {jobBenefitsOptions.map((item) => (
                                            <FormField key={item.id} control={form.control} name="benefits"
                                                render={({ field }) => (
                                                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                                        <FormControl>
                                                            <Checkbox
                                                                checked={field.value?.includes(item.id)}
                                                                onCheckedChange={(checked) => {
                                                                    return checked
                                                                    ? form.setValue('benefits', [...(field.value || []), item.id])
                                                                    : form.setValue('benefits', field.value?.filter((v) => v !== item.id))
                                                                }}
                                                            />
                                                        </FormControl>
                                                        <FormLabel className="font-normal">{item.label}</FormLabel>
                                                    </FormItem>
                                                )}
                                            />
                                        ))}
                                    </div>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                        </div>

                        {/* Sección Requisitos y Responsabilidades */}
                        <div className="space-y-6 p-6 border rounded-lg">
                           <h3 className="text-lg font-semibold">Requisitos y Responsabilidades</h3>
                            <div className="grid md:grid-cols-2 gap-6">
                                <FormField control={form.control} name="education" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Escolaridad Mínima</FormLabel>
                                        <FormControl><Input placeholder="Ej. Licenciatura, Preparatoria terminada" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="minExperience" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Experiencia Mínima (Opcional)</FormLabel>
                                        <FormControl><Input placeholder="Ej. 2 años en puesto similar" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                            </div>
                            <div className="grid md:grid-cols-2 gap-x-8 gap-y-6">
                                <ReplicableInput name="skills" control={form.control} label="Habilidades / Competencias" placeholder="Ej. Proactividad" />
                                <ReplicableInput name="responsibilities" control={form.control} label="Responsabilidades Clave" placeholder="Ej. Atender a clientes" />
                            </div>
                              {form.formState.errors.skills?.message && (
                                <p className="text-sm text-destructive">{String(form.formState.errors.skills.message)}</p>
                              )}
                              {form.formState.errors.responsibilities?.message && (
                                <p className="text-sm text-destructive">{String(form.formState.errors.responsibilities.message)}</p>
                              )}
                        </div>

                         {/* Sección Postulación */}
                        <div className="space-y-6 p-6 border rounded-lg">
                             <h3 className="text-lg font-semibold">Información de Postulación</h3>
                            <FormField control={form.control} name="applyUrl" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>URL para Postularse (Opcional)</FormLabel>
                                    <FormControl><Input type="url" placeholder="https://tuempresa.com/vacante" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                             <FormField control={form.control} name="applyEmail" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Email de Contacto (Opcional)</FormLabel>
                                    <FormControl><Input type="email" placeholder="rh@tuempresa.com" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                             <FormField control={form.control} name="contactInfo" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Otras Instrucciones de Contacto</FormLabel>
                                    <FormControl><Textarea placeholder="Ej. 'Llamar al 951-123-4567 de 9am a 5pm' o 'Presentarse con solicitud elaborada en la dirección'." {...field} /></FormControl>
                                    <FormDescription>Proporciona al menos un método de postulación.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            {form.formState.errors.contactInfo?.message && (
                                <p className="text-sm font-medium text-destructive">{form.formState.errors.contactInfo.message as string}</p>
                            )}
                        </div>

                        <div className="flex justify-end gap-2 pt-4">
                            <Button type="button" variant="outline" onClick={() => router.back()}>Cancelar</Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {isEditMode ? 'Guardar Cambios' : 'Publicar Oferta'}
                            </Button>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}

// Wrapper to verify the plan before showing the form
function JobFormPageContent({ jobId }: { jobId: string | null }) {
    const { user, loading: authLoading } = useAuth();
    const params = useParams();
    const router = useRouter();
    const { toast } = useToast();

    const businessId = params.id as string;
    const isEditMode = !!jobId;

    const [componentState, setComponentState] = useState<'loading' | 'allowed' | 'denied' | 'error'>('loading');
    const [initialData, setInitialData] = useState<JobFormData | undefined>(undefined);
    const [planName, setPlanName] = useState('');

    useEffect(() => {
        if (authLoading || !user || !businessId) return;

        async function verifyAndFetchData() {
            try {
                const businessRef = doc(db, 'businesses', businessId);
                const businessSnap = await getDoc(businessRef);
                if (!businessSnap.exists() || businessSnap.data().ownerId !== user.uid) {
                    toast({ title: "No autorizado", variant: "destructive" });
                    router.push('/dashboard');
                    return;
                }
                
                if (isEditMode) {
                    const jobRef = doc(db, `businesses/${businessId}/jobs`, jobId as string);
                    const jobSnap = await getDoc(jobRef);
                    if (!jobSnap.exists()) {
                        toast({ title: "Oferta no encontrada", variant: "destructive" });
                        router.push(`/dashboard/mis-negocios/${businessId}`);
                        return;
                    }
                    const data = jobSnap.data();
                    const sanitizedData = { ...data };
                    if (sanitizedData.expiresAt instanceof Timestamp) {
                        sanitizedData.expiresAt = sanitizedData.expiresAt.toDate();
                    }
                    sanitizedData.skills = (sanitizedData.skills || []).map((value: string) => ({ value }));
                    sanitizedData.responsibilities = (sanitizedData.responsibilities || []).map((value: string) => ({ value }));

                    setInitialData(sanitizedData as JobFormData);
                    setComponentState('allowed');
                } else {
                    const planId = businessSnap.data().planId as PlanId || 'gratis';
                    const plan = PLANES[planId];
                    setPlanName(plan.nombre);
                    const maxJobs = plan.features.maxVacantes;

                    if (maxJobs === 0) {
                        setComponentState('denied');
                        return;
                    }

                    const thirtyDaysAgo = new Date();
                    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                    const jobsQuery = query(
                        collection(db, `businesses/${businessId}/jobs`),
                        where('createdAt', '>=', Timestamp.fromDate(thirtyDaysAgo))
                    );

                    const querySnapshot = await getDocs(jobsQuery);
                    if (querySnapshot.size >= maxJobs) {
                         setComponentState('denied');
                    } else {
                         setComponentState('allowed');
                    }
                }
            } catch (error) {
                console.error("Error verifying/fetching data:", error);
                toast({ title: "Error", description: "No se pudo cargar la información.", variant: "destructive" });
                setComponentState('error');
            }
        }
        
        verifyAndFetchData();

    }, [user, authLoading, businessId, jobId, isEditMode, router, toast]);

    const handleBuyPost = () => {
        toast({
            title: 'Función Próximamente',
            description: 'La pasarela de pago para comprar publicaciones extra aún no está habilitada. Por favor, contacta a soporte.',
        });
    }

    if (componentState === 'loading') {
        return (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-muted-foreground">{isEditMode ? 'Cargando oferta...' : 'Verificando tu plan...'}</p>
            </div>
        );
    }

    if (componentState === 'denied') {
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
                            Has alcanzado el límite de publicaciones de tu plan <span className="font-bold">{planName}</span> para el ciclo actual.
                        </AlertDescription>
                    </Alert>
                    <div className="mt-6 flex flex-col sm:flex-row justify-center gap-4">
                         <Button variant="outline" asChild>
                           <Link href={`/dashboard/mis-negocios/${businessId}`}>Volver al Panel</Link>
                         </Button>
                         <Button asChild>
                           <Link href={`/planes?businessId=${businessId}`}>Mejorar Plan</Link>
                         </Button>
                         <Button onClick={handleBuyPost} variant="secondary">
                            Comprar 1 Publicación Extra ($100 MXN)
                         </Button>
                    </div>
                </CardContent>
            </Card>
        );
    }
    
    if (componentState === 'error') {
         return (
            <Card className="max-w-2xl mx-auto">
                <CardHeader><CardTitle>Error</CardTitle></CardHeader>
                <CardContent><p>No se pudo cargar la información. Por favor, intenta de nuevo.</p></CardContent>
            </Card>
        );
    }

    return <JobForm initialData={initialData} jobId={jobId || undefined} />;
}

function JobFormPage() {
    const searchParams = useSearchParams();
    const jobId = searchParams.get('jobId');

    return (
        <Suspense fallback={
            <div className="flex flex-col items-center justify-center h-64 gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-muted-foreground">Cargando...</p>
            </div>
        }>
            <JobFormPageContent jobId={jobId} />
        </Suspense>
    )
}

export default function JobFormPageWrapper() {
    return <Suspense><JobFormPage /></Suspense>;
}
