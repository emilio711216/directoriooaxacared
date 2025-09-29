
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
import { eventSchema, type EventFormData, eventCategoryOptions } from '@/schemas/event.schema';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/auth-context';
import { useRouter, useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, addDoc, serverTimestamp, query, where, getDocs, Timestamp, updateDoc } from 'firebase/firestore';
import { PLANES, PlanId } from '@/config/plans';
import { Loader2, AlertTriangle, Calendar as CalendarIcon, Link as LinkIcon, Users, DollarSign, Ticket, Tv, Info, Contact, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface EventFormLogicProps {
    initialData?: EventFormData;
    isEditMode: boolean;
    eventId?: string;
}

function EventFormComponent({ initialData, isEditMode, eventId }: EventFormLogicProps) {
    const { toast } = useToast();
    const { user } = useAuth();
    const router = useRouter();
    const params = useParams();
    const businessId = params.id as string;
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<EventFormData>({
        resolver: zodResolver(eventSchema),
        defaultValues: initialData || {
            title: '',
            description: '',
            category: undefined,
            imageUrl: '',
            tags: [],
            isOnline: false,
            location: '',
            venue: '',
            cost: '',
            url: '',
            platform: '',
            accessRequirements: '',
            contactName: '',
            contactDetails: '',
        },
    });
    
    const isOnline = form.watch('isOnline');

    async function onSubmit(data: EventFormData) {
        if (!user || !businessId) {
            toast({ title: 'Error', description: 'No autenticado.', variant: 'destructive' });
            return;
        }
        setIsSubmitting(true);
        try {
            const eventData: any = {
                ...data,
                tags: data.tags?.map(t => t.trim()).filter(t => t) || [],
                businessId: businessId,
                createdBy: user.uid,
                updatedAt: serverTimestamp(),
                status: 'active',
            };
            
            Object.keys(eventData).forEach(key => {
              if (eventData[key] === undefined) {
                delete eventData[key];
              }
            });

            if(isEditMode) {
                const eventRef = doc(db, `businesses/${businessId}/events`, eventId as string);
                await updateDoc(eventRef, eventData);
                toast({ title: 'Éxito', description: 'El evento ha sido actualizado.' });
            } else {
                eventData.createdAt = serverTimestamp();
                await addDoc(collection(db, `businesses/${businessId}/events`), eventData);
                toast({ title: 'Éxito', description: 'El evento ha sido publicado.' });
            }
            router.push(`/dashboard/mis-negocios/${businessId}/eventos`);
        } catch (error: any) {
            console.error("Error creating/updating event: ", error);
            toast({ title: 'Error', description: 'No se pudo guardar el evento.', variant: 'destructive' });
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
         <Card className="max-w-4xl mx-auto">
            <CardHeader>
                <CardTitle>{isEditMode ? 'Editar Evento' : 'Crear Nuevo Evento'}</CardTitle>
                <CardDescription>Promociona un evento, taller o actividad especial para la comunidad.</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                        
                        <div className="space-y-6 p-6 border rounded-lg">
                            <h3 className="text-lg font-semibold flex items-center gap-2"><Info /> Información General</h3>
                            <FormField control={form.control} name="title" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Nombre del Evento</FormLabel>
                                    <FormControl><Input placeholder="Ej. Taller de Arte, Noche de Música en Vivo" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            <FormField control={form.control} name="description" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Descripción Completa del Evento</FormLabel>
                                    <FormControl><Textarea placeholder="Describe los detalles, a quién va dirigido, qué pueden esperar los asistentes, etc." className="min-h-[150px]" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormField control={form.control} name="category" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Categoría</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <FormControl><SelectTrigger><SelectValue placeholder="Elige una categoría" /></SelectTrigger></FormControl>
                                            <SelectContent>
                                                {eventCategoryOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="tags" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Etiquetas / Hashtags</FormLabel>
                                        <FormControl><Input placeholder="Ej. #musica, #familia, #arte" onChange={e => field.onChange(e.target.value.split(',').map(t => t.trim()))} /></FormControl>
                                        <FormDescription>Separa las etiquetas con comas.</FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                            </div>
                             <FormField control={form.control} name="imageUrl" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Imagen Destacada (URL)</FormLabel>
                                    <FormControl><Input placeholder="https://ejemplo.com/imagen-del-evento.jpg" {...field} /></FormControl>
                                    <FormDescription>Pega el enlace a una imagen promocional para tu evento.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                        </div>

                        <div className="space-y-6 p-6 border rounded-lg">
                            <h3 className="text-lg font-semibold flex items-center gap-2"><CalendarIcon /> Fecha y Hora</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormField control={form.control} name="startDate" render={({ field }) => (
                                    <FormItem className="flex flex-col">
                                        <FormLabel>Fecha de Inicio</FormLabel>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <FormControl>
                                                    <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                                        {field.value ? format(field.value, "PPP, h:mm a") : <span>Elige una fecha y hora</span>}
                                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                    </Button>
                                                </FormControl>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0" align="start">
                                                <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                                                <div className="p-2 border-t"><Input type="time" defaultValue={field.value ? format(field.value, 'HH:mm') : ''} onChange={e => {
                                                    const date = field.value || new Date();
                                                    const [hours, minutes] = e.target.value.split(':');
                                                    date.setHours(parseInt(hours), parseInt(minutes));
                                                    field.onChange(new Date(date));
                                                }}/></div>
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
                                                        {field.value ? format(field.value, "PPP, h:mm a") : <span>Elige una fecha y hora</span>}
                                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                    </Button>
                                                </FormControl>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0" align="start">
                                                <Calendar mode="single" selected={field.value} onSelect={field.onChange} />
                                                <div className="p-2 border-t"><Input type="time" defaultValue={field.value ? format(field.value, 'HH:mm') : ''} onChange={e => {
                                                    const date = field.value || new Date();
                                                    const [hours, minutes] = e.target.value.split(':');
                                                    date.setHours(parseInt(hours), parseInt(minutes));
                                                    field.onChange(new Date(date));
                                                }}/></div>
                                            </PopoverContent>
                                        </Popover>
                                        <FormDescription className="text-xs">Si el evento dura varios días.</FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                            </div>
                        </div>

                        <div className="space-y-6 p-6 border rounded-lg">
                            <FormField control={form.control} name="isOnline" render={({ field }) => (
                                <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                                    <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                                    <FormLabel className="text-lg font-semibold flex items-center gap-2">
                                        {isOnline ? <><Tv /> Evento Virtual</> : <><Users/> Evento Presencial</>}
                                    </FormLabel>
                                </FormItem>
                             )}/>
                             <hr />
                            {isOnline ? (
                                <div className="space-y-6">
                                     <FormField control={form.control} name="url" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Enlace de Acceso</FormLabel>
                                            <FormControl><Input placeholder="https://zoom.us/j/123456789" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}/>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <FormField control={form.control} name="platform" render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Plataforma</FormLabel>
                                                <FormControl><Input placeholder="Zoom, Google Meet, YouTube Live" {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}/>
                                         <FormField control={form.control} name="accessRequirements" render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Requisitos de Acceso</FormLabel>
                                                <FormControl><Input placeholder="Registro previo, contraseña, pago..." {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}/>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                     <FormField control={form.control} name="location" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Ubicación / Dirección</FormLabel>
                                            <FormControl><Input placeholder="Ej. M. Bravo 214, Centro, Oaxaca" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}/>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                         <FormField control={form.control} name="venue" render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Lugar Específico</FormLabel>
                                                <FormControl><Input placeholder="Salón 'La Capilla', Restaurante 'El Sol'" {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}/>
                                        <FormField control={form.control} name="cost" render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Costo de Entrada</FormLabel>
                                                <FormControl><Input placeholder="Ej: $150, Entrada Libre, Cooperación voluntaria" {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}/>
                                        <FormField control={form.control} name="capacity" render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Capacidad / Aforo</FormLabel>
                                                <FormControl><Input type="number" placeholder="100" {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}/>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="space-y-6 p-6 border rounded-lg">
                            <h3 className="text-lg font-semibold flex items-center gap-2"><Contact/> Información de Contacto (Opcional)</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormField control={form.control} name="contactName" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Nombre de Contacto</FormLabel>
                                        <FormControl><Input placeholder="Juan Pérez" {...field} /></FormControl>
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="contactDetails" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Teléfono, Correo o WhatsApp</FormLabel>
                                        <FormControl><Input placeholder="9511234567 o info@evento.com" {...field} /></FormControl>
                                    </FormItem>
                                )}/>
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-8">
                            <Button type="button" variant="outline" onClick={() => router.back()}>Cancelar</Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {isEditMode ? 'Guardar Cambios' : 'Publicar Evento'}
                            </Button>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}


export default function EventForm({ eventId }: { eventId?: string }) {
    const { user, loading: authLoading } = useAuth();
    const params = useParams();
    const businessId = params.id as string;
    const router = useRouter();
    const { toast } = useToast();
    const isEditMode = !!eventId;

    const [componentState, setComponentState] = useState<'loading' | 'allowed' | 'denied_limit' | 'denied_status' | 'denied_auth'>('loading');
    const [planName, setPlanName] = useState('');
    const [initialData, setInitialData] = useState<EventFormData | undefined>(undefined);

    useEffect(() => {
        if (authLoading) return;
        if (!user || !businessId) {
             const redirectPath = isEditMode ? `/dashboard/mis-negocios/${businessId}/eventos/${eventId}/editar` : `/dashboard/mis-negocios/${businessId}/eventos/crear`;
             if (!authLoading) router.push(`/acceso?redirect=${redirectPath}`);
            return;
        }

        async function verifyAccessAndPlan() {
            try {
                const businessRef = doc(db, 'businesses', businessId);
                const businessSnap = await getDoc(businessRef);
                if (!businessSnap.exists() || businessSnap.data().ownerId !== user.uid) {
                    toast({title: "No autorizado", description: "No tienes permiso para acceder a este negocio.", variant: "destructive"});
                    setComponentState('denied_auth');
                    router.push('/dashboard');
                    return;
                }

                const businessData = businessSnap.data();

                if(isEditMode) {
                    const eventRef = doc(db, `businesses/${businessId}/events`, eventId as string);
                    const eventSnap = await getDoc(eventRef);
                    if (!eventSnap.exists()) {
                        toast({ title: "Evento no encontrado", variant: "destructive" });
                        router.push(`/dashboard/mis-negocios/${businessId}/eventos`);
                        return;
                    }
                    const data = eventSnap.data();
                    if (data.startDate instanceof Timestamp) data.startDate = data.startDate.toDate();
                    if (data.endDate instanceof Timestamp) data.endDate = data.endDate.toDate();
                    setInitialData(data as EventFormData);
                    setComponentState('allowed');
                    return;
                }
                
                if (businessData.status !== 'active') {
                    setComponentState('denied_status');
                    return;
                }

                const planId = businessData.planId as PlanId || 'gratis';
                const plan = PLANES[planId];
                setPlanName(plan.nombre);
                const maxEventos = plan.features.maxEventos;

                if (maxEventos === 0) {
                    setComponentState('denied_limit');
                    return;
                }
                
                if (maxEventos === -1) {
                    setComponentState('allowed');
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
                     setComponentState('denied_limit');
                } else {
                     setComponentState('allowed');
                }

            } catch (error) {
                console.error("Error verifying plan for event posting:", error);
                toast({title: "Error de verificación", description: "No se pudo verificar tu plan.", variant: "destructive"});
                setComponentState('denied_auth');
            }
        }
        
        verifyAccessAndPlan();

    }, [user, authLoading, businessId, router, toast, isEditMode, eventId]);

    if (componentState === 'loading') {
        return (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-muted-foreground">Verificando acceso y plan...</p>
            </div>
        )
    }

    if (componentState !== 'allowed') {
        let title = "Acceso Denegado";
        let description = "No tienes permitido realizar esta acción.";
        let icon = <AlertTriangle className="text-destructive" />;

        switch (componentState) {
            case 'denied_status':
                title = "Negocio no Activo";
                description = "Tu negocio debe ser revisado y aprobado por un administrador antes de poder crear eventos. Por favor, espera a que tu negocio sea activado.";
                icon = <ShieldAlert className="text-amber-500" />;
                break;
            case 'denied_limit':
                title = "Límite de Eventos Alcanzado";
                description = `Has alcanzado el límite de publicaciones de tu plan ${planName ? `(${planName})` : ''} para el ciclo actual. Considera mejorar tu plan para crear más.`;
                break;
        }

        return (
             <Card className="max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        {icon}
                        <span>{title}</span>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Alert variant={componentState === 'denied_limit' ? 'destructive' : 'default'}>
                         <AlertTitle>No puedes crear un evento en este momento</AlertTitle>
                        <AlertDescription>
                           {description}
                        </AlertDescription>
                    </Alert>
                    <div className="mt-6 flex flex-col sm:flex-row justify-center gap-4">
                         <Button variant="outline" asChild>
                           <Link href={`/dashboard/mis-negocios/${businessId}`}>Volver al Panel</Link>
                         </Button>
                         {componentState === 'denied_limit' && (
                             <Button asChild>
                               <Link href={`/planes?businessId=${businessId}`}>Mejorar Plan</Link>
                             </Button>
                         )}
                    </div>
                </CardContent>
            </Card>
        )
    }

    return <EventFormComponent initialData={initialData} isEditMode={isEditMode} eventId={eventId} />;
}
