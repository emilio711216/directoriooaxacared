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
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { eventSchema, type EventFormData } from '@/schemas/event.schema';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/auth-context';
import { useRouter, useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, addDoc, serverTimestamp, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { PLANES, PlanId } from '@/config/plans';
import { Loader2, AlertTriangle, Calendar as CalendarIcon } from 'lucide-react';
import Link from 'next/link';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

function EventForm() {
    const { toast } = useToast();
    const { user } = useAuth();
    const router = useRouter();
    const params = useParams();
    const businessId = params.id as string;
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<EventFormData>({
        resolver: zodResolver(eventSchema),
        defaultValues: {
            title: '',
            description: '',
            location: '',
            isOnline: false,
            url: '',
        },
    });

    async function onSubmit(data: EventFormData) {
        if (!user || !businessId) {
            toast({ title: 'Error', description: 'No autenticado.', variant: 'destructive' });
            return;
        }
        setIsSubmitting(true);
        try {
            await addDoc(collection(db, `businesses/${businessId}/events`), {
                ...data,
                businessId: businessId,
                createdBy: user.uid,
                createdAt: serverTimestamp(),
                status: 'active',
            });
            toast({ title: 'Éxito', description: 'El evento ha sido publicado.' });
            router.push(`/dashboard/mis-negocios/${businessId}`);
        } catch (error: any) {
            console.error("Error creating event: ", error);
            toast({ title: 'Error', description: 'No se pudo crear el evento.', variant: 'destructive' });
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
         <Card className="max-w-3xl mx-auto">
            <CardHeader>
                <CardTitle>Crear Nuevo Evento</CardTitle>
                <CardDescription>Promociona un evento, taller o actividad especial.</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <FormField control={form.control} name="title" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Nombre del Evento</FormLabel>
                                <FormControl><Input placeholder="Ej. Taller de Arte, Noche de Música en Vivo" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}/>
                        <FormField control={form.control} name="description" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Descripción del Evento</FormLabel>
                                <FormControl><Textarea placeholder="Describe los detalles del evento, a quién va dirigido, etc." className="min-h-[120px]" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}/>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormField control={form.control} name="startDate" render={({ field }) => (
                                <FormItem className="flex flex-col">
                                    <FormLabel>Fecha de Inicio</FormLabel>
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
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            <FormField control={form.control} name="endDate" render={({ field }) => (
                                <FormItem className="flex flex-col">
                                    <FormLabel>Fecha de Fin (Opcional)</FormLabel>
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
                                            <Calendar mode="single" selected={field.value} onSelect={field.onChange} />
                                        </PopoverContent>
                                    </Popover>
                                    <FormDescription className="text-xs">Si el evento dura varios días.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                        </div>
                        <FormField control={form.control} name="location" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Ubicación</FormLabel>
                                <FormControl><Input placeholder="Ej. M. Bravo 214, Centro, Oaxaca" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}/>
                         <FormField control={form.control} name="isOnline" render={({ field }) => (
                            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                                <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                                <div className="space-y-1 leading-none">
                                <FormLabel>¿Es un evento en línea?</FormLabel>
                                <FormDescription>Marca esta casilla si el evento es virtual.</FormDescription>
                                </div>
                            </FormItem>
                         )}/>
                        <FormField control={form.control} name="url" render={({ field }) => (
                            <FormItem>
                                <FormLabel>URL del Evento (Opcional)</FormLabel>
                                <FormControl><Input placeholder="https://ejemplo.com/evento" {...field} /></FormControl>
                                <FormDescription>Link para registro, compra de boletos o más información.</FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}/>

                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => router.back()}>Cancelar</Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Publicar Evento
                            </Button>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}

function CreateEventPage() {
    const { user, loading: authLoading } = useAuth();
    const params = useParams();
    const businessId = params.id as string;
    const router = useRouter();
    const { toast } = useToast();

    const [verificationState, setVerificationState] = useState<'loading' | 'allowed' | 'denied'>('loading');
    const [planName, setPlanName] = useState('');

    useEffect(() => {
        if (authLoading || !user || !businessId) return;

        async function verifyPlan() {
            try {
                const businessRef = doc(db, 'businesses', businessId);
                const businessSnap = await getDoc(businessRef);
                if (!businessSnap.exists() || businessSnap.data().ownerId !== user.uid) {
                    toast({title: "No autorizado", description: "No tienes permiso para acceder a este negocio.", variant: "destructive"});
                    router.push('/dashboard');
                    return;
                }

                const planId = businessSnap.data().planId as PlanId || 'gratis';
                const plan = PLANES[planId];
                setPlanName(plan.nombre);
                const maxEventos = plan.features.maxEventos;

                if (maxEventos === 0) {
                    setVerificationState('denied');
                    return;
                }

                const thirtyDaysAgo = new Date();
                thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                const eventsQuery = query(
                    collection(db, `businesses/${businessId}/events`),
                    where('createdAt', '>=', Timestamp.fromDate(thirtyDaysAgo))
                );

                const querySnapshot = await getDocs(eventsQuery);
                const recentPostsCount = querySnapshot.size;
                
                if (recentPostsCount >= maxEventos) {
                     setVerificationState('denied');
                } else {
                     setVerificationState('allowed');
                }

            } catch (error) {
                console.error("Error verifying plan for event posting:", error);
                toast({title: "Error de verificación", description: "No se pudo verificar tu plan.", variant: "destructive"});
                setVerificationState('denied');
            }
        }
        
        verifyPlan();

    }, [user, authLoading, businessId, router, toast]);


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
                        <span>Límite de Eventos Alcanzado</span>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Alert variant="destructive">
                        <AlertTitle>No puedes publicar más eventos.</AlertTitle>
                        <AlertDescription>
                            Has alcanzado el límite de publicaciones de tu plan <span className="font-bold">{planName}</span> para el ciclo actual. Para promocionar más eventos, considera mejorar tu plan.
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

    return <EventForm />;
}

export default CreateEventPage;
