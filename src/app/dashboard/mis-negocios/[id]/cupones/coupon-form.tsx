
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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { couponSchema, type CouponFormData } from '@/schemas/coupon.schema';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/auth-context';
import { useRouter, useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, addDoc, serverTimestamp, query, where, getDocs, Timestamp, updateDoc } from 'firebase/firestore';
import { PLANES, PlanId } from '@/config/plans';
import { Loader2, AlertTriangle, Calendar as CalendarIcon, Tag, Percent, Ticket, Ship, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Checkbox } from '@/components/ui/checkbox';


interface CouponFormLogicProps {
    initialData?: CouponFormData;
    isEditMode: boolean;
    couponId?: string;
}

function CouponFormComponent({ initialData, isEditMode, couponId }: CouponFormLogicProps) {
    const { toast } = useToast();
    const { user } = useAuth();
    const router = useRouter();
    const params = useParams();
    const businessId = params.id as string;
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<CouponFormData>({
        resolver: zodResolver(couponSchema),
        defaultValues: initialData || {
            title: '',
            description: '',
            code: '',
            status: 'active',
            discountType: undefined,
            discountValue: '',
            isOnline: false,
            redeemUrl: '',
            location: '',
            usageLimit: 0,
            conditions: '',
            restrictions: '',
            tags: [],
        },
    });

    const isOnline = form.watch('isOnline');
    const discountType = form.watch('discountType');

    async function onSubmit(data: CouponFormData) {
        if (!user || !businessId) {
            toast({ title: 'Error', description: 'No se pudo verificar la autenticación o el negocio.', variant: 'destructive' });
            return;
        }
        setIsSubmitting(true);
        try {
            const couponData: any = {
                ...data,
                tags: data.tags?.map(t => t.trim()).filter(t => t) || [],
                businessId: businessId,
                createdBy: user.uid,
                updatedAt: serverTimestamp(),
            };

            if (data.expiresAt) {
                couponData.expiresAt = Timestamp.fromDate(data.expiresAt);
            }

            if ((data.discountType === 'percentage' || data.discountType === 'fixed') && data.discountValue) {
                couponData.discountValue = Number(data.discountValue);
            }
             
            if (data.isOnline) {
                delete couponData.location;
            } else {
                delete couponData.redeemUrl;
            }

            Object.keys(couponData).forEach(key => {
              if (couponData[key] === undefined || couponData[key] === '') {
                delete couponData[key];
              }
            });

            if (isEditMode) {
                const couponRef = doc(db, `businesses/${businessId}/coupons`, couponId as string);
                await updateDoc(couponRef, couponData);
                toast({ title: 'Éxito', description: 'El cupón ha sido actualizado.' });
            } else {
                couponData.createdAt = serverTimestamp();
                await addDoc(collection(db, `businesses/${businessId}/coupons`), couponData);
                toast({ title: 'Éxito', description: 'El cupón ha sido publicado.' });
            }
            
            router.push(`/dashboard/mis-negocios/${businessId}/cupones`);

        } catch (error: any) {
            console.error("Error creating/updating coupon: ", error);
            toast({ title: 'Error', description: `No se pudo guardar el cupón. ${error.message}`, variant: 'destructive' });
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
         <Card className="max-w-3xl mx-auto">
            <CardHeader>
                <CardTitle>{isEditMode ? 'Editar Cupón' : 'Crear Nuevo Cupón'}</CardTitle>
                <CardDescription>Completa los detalles de tu promoción o descuento para la comunidad.</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

                        <div className="space-y-6 p-6 border rounded-lg">
                           <h3 className="text-lg font-semibold">Información Esencial</h3>
                            <FormField control={form.control} name="title" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Título del Cupón</FormLabel>
                                    <FormControl><Input placeholder="Ej. 20% de descuento en desayunos" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                             <FormField control={form.control} name="description" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Descripción</FormLabel>
                                    <FormControl><Textarea placeholder="Describe en qué consiste la promoción, qué productos o servicios incluye." className="min-h-[100px]" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                             <FormField control={form.control} name="imageUrl" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Imagen Destacada (URL)</FormLabel>
                                    <FormControl><Input placeholder="https://ejemplo.com/promo.jpg" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormField control={form.control} name="code" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Código del Cupón (Opcional)</FormLabel>
                                        <FormControl><Input placeholder="Ej. VERANO2024" {...field} /></FormControl>
                                        <FormDescription className="text-xs">El código que los clientes usarán.</FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="expiresAt" render={({ field }) => (
                                    <FormItem className="flex flex-col">
                                        <FormLabel>Fecha de Vencimiento (Opcional)</FormLabel>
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
                                        <FormDescription className="text-xs">El cupón se ocultará después de esta fecha.</FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                            </div>
                        </div>

                        <div className="space-y-6 p-6 border rounded-lg">
                           <h3 className="text-lg font-semibold">Detalles del Descuento</h3>
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormField control={form.control} name="discountType" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Tipo de Descuento</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <FormControl><SelectTrigger><SelectValue placeholder="Selecciona un tipo" /></SelectTrigger></FormControl>
                                            <SelectContent>
                                                <SelectItem value="percentage"><Percent className="inline-block mr-2 h-4 w-4"/>Porcentaje (%)</SelectItem>
                                                <SelectItem value="fixed"><Tag className="inline-block mr-2 h-4 w-4"/>Monto Fijo ($)</SelectItem>
                                                <SelectItem value="free-shipping"><Ship className="inline-block mr-2 h-4 w-4"/>Envío Gratis</SelectItem>
                                                <SelectItem value="other"><Ticket className="inline-block mr-2 h-4 w-4"/>Otro (Ej. 2x1, regalo)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="discountValue" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Valor del Descuento</FormLabel>
                                        <FormControl><Input 
                                            placeholder={discountType === 'percentage' || discountType === 'fixed' ? 'Ej. 20 o 50' : "Ej. 2x1 en bebidas"} 
                                            {...field} 
                                            type={discountType === 'percentage' || discountType === 'fixed' ? 'number' : 'text'}
                                            disabled={discountType === 'free-shipping'} 
                                        /></FormControl>
                                        <FormDescription className="text-xs">No aplica para "Envío gratis".</FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                           </div>
                            <FormField control={form.control} name="conditions" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Condiciones de Uso (Opcional)</FormLabel>
                                    <FormControl><Textarea placeholder="Ej. En compras mayores a $500. Válido solo en sucursal centro." {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            <FormField control={form.control} name="usageLimit" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Límite de Usos (Opcional)</FormLabel>
                                    <FormControl><Input type="number" placeholder="Ej. 100" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10) || 0)} /></FormControl>
                                    <FormDescription>Número total de veces que este cupón puede ser usado. Deja en 0 para ilimitado.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                        </div>

                        <div className="space-y-6 p-6 border rounded-lg">
                           <h3 className="text-lg font-semibold">Alcance y Restricciones</h3>
                            <FormField control={form.control} name="isOnline" render={({ field }) => (
                                <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                                    <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                                    <FormLabel>Válido para compras en línea</FormLabel>
                                </FormItem>
                             )}/>
                             {isOnline ? (
                                <FormField control={form.control} name="redeemUrl" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Enlace de Redención</FormLabel>
                                        <FormControl><Input placeholder="https://tu-tienda.com/aplicar-cupon" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                             ) : (
                                <FormField control={form.control} name="location" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Ubicación física donde es válido</FormLabel>
                                        <FormControl><Input placeholder="Ej. Sucursal Centro" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                             )}

                            <FormField control={form.control} name="restrictions" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Restricciones Adicionales (Opcional)</FormLabel>
                                    <FormControl><Textarea placeholder="Ej. No acumulable con otras promociones. Válido de lunes a viernes." {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                             <FormField control={form.control} name="tags" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Etiquetas (Opcional)</FormLabel>
                                    <FormControl><Input placeholder="Ej. #verano, #desayunos" onChange={e => field.onChange(e.target.value.split(',').map(t => t.trim()))} /></FormControl>
                                    <FormDescription>Separa las etiquetas con comas.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                        </div>

                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => router.back()}>Cancelar</Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {isEditMode ? 'Guardar Cambios' : 'Crear Cupón'}
                            </Button>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}

// Main component with verification logic
export default function CouponForm({ couponId }: { couponId?: string }) {
    const { user, loading: authLoading } = useAuth();
    const params = useParams();
    const businessId = params.id as string;
    const router = useRouter();
    const { toast } = useToast();
    const isEditMode = !!couponId;

    const [componentState, setComponentState] = useState<'loading' | 'allowed' | 'denied_limit' | 'denied_status' | 'denied_auth'>('loading');
    const [planName, setPlanName] = useState('');
    const [initialData, setInitialData] = useState<CouponFormData | undefined>(undefined);

    useEffect(() => {
        if (authLoading) return;
        if (!user || !businessId) {
            if (!authLoading) {
                 const redirectPath = isEditMode ? `/dashboard/mis-negocios/${businessId}/cupones/${couponId}/editar` : `/dashboard/mis-negocios/${businessId}/cupones/crear`;
                 router.push(`/acceso?redirect=${redirectPath}`);
            }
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
                
                if (isEditMode) {
                     const couponRef = doc(db, `businesses/${businessId}/coupons`, couponId as string);
                     const couponSnap = await getDoc(couponRef);
                     if (!couponSnap.exists()) {
                         toast({ title: "Cupón no encontrado", variant: "destructive" });
                         router.push(`/dashboard/mis-negocios/${businessId}/cupones`);
                         return;
                     }
                     const data = couponSnap.data();
                     // Convert Firestore Timestamps to JS Dates
                     if (data.expiresAt instanceof Timestamp) {
                         data.expiresAt = data.expiresAt.toDate();
                     }
                     if (data.discountValue) {
                         data.discountValue = String(data.discountValue);
                     }
                     setInitialData(data as CouponFormData);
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
                const maxCupones = plan.features.maxCupones;

                if (maxCupones === 0) {
                    setComponentState('denied_limit');
                    return;
                }

                if (maxCupones === -1) {
                    setComponentState('allowed');
                    return;
                }

                const thirtyDaysAgo = new Date();
                thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                const couponsQuery = query(
                    collection(db, `businesses/${businessId}/coupons`),
                    where('createdAt', '>=', Timestamp.fromDate(thirtyDaysAgo))
                );

                const querySnapshot = await getDocs(couponsQuery);
                const recentPostsCount = querySnapshot.size;
                
                if (recentPostsCount >= maxCupones) {
                     setComponentState('denied_limit');
                } else {
                     setComponentState('allowed');
                }

            } catch (error) {
                console.error("Error verifying plan for coupon posting:", error);
                toast({title: "Error de verificación", description: "No se pudo verificar tu plan.", variant: "destructive"});
                setComponentState('denied_auth');
            }
        }
        
        verifyAccessAndPlan();

    }, [user, authLoading, businessId, router, toast, isEditMode, couponId]);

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
                description = "Tu negocio debe ser revisado y aprobado por un administrador antes de poder crear cupones. Por favor, espera a que tu negocio sea activado.";
                icon = <ShieldAlert className="text-amber-500" />;
                break;
            case 'denied_limit':
                title = "Límite de Cupones Alcanzado";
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
                         <AlertTitle>No puedes crear un cupón en este momento</AlertTitle>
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

    return <CouponFormComponent initialData={initialData} isEditMode={isEditMode} couponId={couponId} />;
}
